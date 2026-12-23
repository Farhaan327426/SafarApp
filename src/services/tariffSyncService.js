// @ts-check
/**
 * SAFAR — Tariff Synchronization Service
 * External Store with synchronous Promise deduplication, offline cache fallback,
 * per-vehicle downgrade/revocation protection, ETag checks, AbortController,
 * and strict lifecycle disposal.
 *
 * Integrity note: `sourceFileHash` identifies the Gazette PDF and is verified
 * in the publishing pipeline. Asymmetric payload-signature verification against
 * a shipped public key is tracked separately and must be added before enabling
 * unattended remote updates.
 */

import { CANONICAL_VEHICLES, validateTariffSchedule } from './tariffValidator.js';
import { resolvePrecedence } from './tariffComparator.js';

const STORAGE_KEY = 'safar_tariff_schedule_v1';
const RETRY_DELAY_MS = 5 * 1000; // 5 seconds
const REVOCATION_STATUSES = ['superseded', 'rejected', 'needs_review'];

/**
 * Checks whether a schedule has passed its validUntil timestamp.
 * @param {any} schedule
 * @returns {boolean}
 */
function isScheduleExpired(schedule) {
  if (!schedule || !schedule.validUntil) return false;
  const expiryMs = new Date(schedule.validUntil).getTime();
  return !isNaN(expiryMs) && Date.now() > expiryMs;
}

/**
 * Checks whether a non-verified entry carries an explicit structured revocation.
 * Note: Cryptographic authentication of revocations depends on signed payloads.
 * @param {import('../types/transit').TariffEntry | undefined} entry
 * @returns {boolean}
 */
function hasExplicitRevocation(entry) {
  if (!entry || !REVOCATION_STATUSES.includes(entry.verificationStatus)) return false;
  if (typeof entry.revocationReason !== 'string' || !entry.revocationReason.trim()) return false;
  if (typeof entry.revokedAt !== 'string' || !entry.revokedAt.trim()) return false;
  return !isNaN(new Date(entry.revokedAt).getTime());
}

/**
 * Validates that every currently verified vehicle either stays verified or
 * carries an explicit revocation record in the incoming schedule.
 * Prevents both full downgrades and silent vehicle swaps that keep the count equal.
 *
 * @param {import('../types/transit').TariffSchedule} current
 * @param {import('../types/transit').TariffSchedule} incoming
 * @returns {{ allowed: boolean, reason: string | null }}
 */
function checkPerVehicleTransition(current, incoming) {
  for (const vId of CANONICAL_VEHICLES) {
    const key = /** @type {import('../types/transit').VehicleId} */ (vId);
    const curEntry = current.tariffs?.[key];
    if (curEntry?.verificationStatus !== 'verified') continue;

    const nextEntry = incoming.tariffs?.[key];
    if (!nextEntry) {
      return {
        allowed: false,
        reason: `Rejected unverified tariff schedule: verified entry for '${vId}' is missing in incoming schedule.`
      };
    }

    if (nextEntry.verificationStatus === 'verified') continue;

    if (!hasExplicitRevocation(nextEntry)) {
      return {
        allowed: false,
        reason: `Rejected unverified tariff schedule: '${vId}' cannot change from 'verified' to '${nextEntry.verificationStatus}' without explicit revocation (revocationReason and revokedAt).`
      };
    }
  }

  return { allowed: true, reason: null };
}

/**
 * Creates an isolated TariffSyncService instance.
 *
 * @param {object} [options]
 * @param {Storage} [options.storage] - Web Storage API compatible object.
 * @param {string} [options.endpoint] - Tariff fetch endpoint.
 * @param {{ setTimeout: typeof setTimeout, clearTimeout: typeof clearTimeout }} [options.scheduler] - Timer scheduler.
 */
export function createTariffSyncService(options = {}) {
  const storage = options.storage ?? (typeof localStorage !== 'undefined' ? localStorage : null);
  const endpoint = options.endpoint ?? '/data/tariffs.json';
  const scheduler = options.scheduler ?? { setTimeout, clearTimeout };

  /** @type {Set<() => void>} */
  const listeners = new Set();

  /** @type {Promise<import('../types/transit').SyncState> | null} */
  let currentSyncPromise = null;

  /** @type {AbortController | null} */
  let activeController = null;

  /** @type {any} */
  let retryTimer = null;

  let disposed = false;

  /** @type {import('../types/transit').TariffSchedule | null} */
  let activeSchedule = null;

  /** @type {import('../types/transit').SyncState} */
  let state = {
    networkCondition:
      typeof navigator !== 'undefined' && navigator.onLine === false ? 'OFFLINE' : 'ONLINE',
    dataFreshness: 'NO_DATA',
    lastSyncedAt: null,
    activeScheduleId: null,
    etag: null,
    tariffs: null,
    error: null
  };

  // Attempt initial load from cache
  if (storage) {
    try {
      const cached = storage.getItem(STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        const validation = validateTariffSchedule(parsed);
        if (validation.isValid) {
          activeSchedule = parsed;
          const expired = isScheduleExpired(parsed);
          state = {
            ...state,
            dataFreshness: expired ? 'CACHE_STALE' : 'CACHE_FRESH',
            activeScheduleId: parsed.activeScheduleId,
            etag: parsed.etag ?? null,
            tariffs: parsed.tariffs,
            lastSyncedAt: parsed.storedAt ?? null
          };
        }
      }
    } catch {
      // Ignore corrupt initial cache read
    }
  }

  function emitChange() {
    if (disposed) return;
    for (const listener of listeners) {
      listener();
    }
  }

  function scheduleRetry() {
    if (disposed || retryTimer != null) return;
    retryTimer = scheduler.setTimeout(() => {
      retryTimer = null;
      if (disposed) return;
      sync(true).catch(() => {});
    }, RETRY_DELAY_MS);

    if (typeof retryTimer?.unref === 'function') {
      retryTimer.unref();
    }
  }

  /**
   * Internal async execution of the sync operation.
   * @param {boolean} force
   * @returns {Promise<import('../types/transit').SyncState>}
   */
  async function executeSync(force) {
    if (disposed) return state;

    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;

    if (!isOnline) {
      state = {
        ...state,
        networkCondition: 'OFFLINE',
        dataFreshness: state.tariffs
          ? isScheduleExpired(activeSchedule)
            ? 'CACHE_STALE'
            : 'CACHE_FRESH'
          : 'NO_DATA',
        error: 'Network offline'
      };
      emitChange();
      return state;
    }

    const controller = new AbortController();
    activeController = controller;

    try {
      /** @type {Record<string, string>} */
      const headers = { Accept: 'application/json' };
      if (!force && state.etag) {
        headers['If-None-Match'] = state.etag;
      }

      const res = await fetch(endpoint, {
        cache: force ? 'reload' : 'default',
        headers,
        signal: controller.signal
      });

      if (disposed) return state;

      if (res.status === 304 && state.tariffs) {
        const now = Date.now();
        state = {
          ...state,
          networkCondition: 'ONLINE',
          dataFreshness: isScheduleExpired(activeSchedule) ? 'CACHE_STALE' : 'CACHE_FRESH',
          lastSyncedAt: now,
          error: null
        };
        emitChange();
        return state;
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const payload = await res.json();

      if (disposed) return state;

      const validation = validateTariffSchedule(payload);
      if (!validation.isValid) {
        throw new Error(`Invalid tariff schema: ${validation.errors.join('; ')}`);
      }

      // Guard against overwriting active schedule with stale or silently downgraded entries
      if (activeSchedule) {
        const precedence = resolvePrecedence(activeSchedule, payload);
        if (precedence === 'CURRENT_SUPERSEDES') {
          throw new Error(
            'Rejected stale tariff schedule: current schedule has later effective precedence.'
          );
        }

        const transition = checkPerVehicleTransition(activeSchedule, payload);
        if (!transition.allowed) {
          throw new Error(transition.reason || 'Rejected unverified tariff schedule.');
        }
      }

      const responseEtag = typeof res.headers?.get === 'function' ? res.headers.get('etag') : null;
      const now = Date.now();

      if (disposed) return state;

      activeSchedule = payload;

      if (storage) {
        try {
          storage.setItem(
            STORAGE_KEY,
            JSON.stringify({ ...payload, storedAt: now, etag: responseEtag })
          );
        } catch {
          // Storage quota full or disabled
        }
      }

      state = {
        networkCondition: 'ONLINE',
        dataFreshness: isScheduleExpired(payload) ? 'CACHE_STALE' : 'CACHE_FRESH',
        lastSyncedAt: now,
        activeScheduleId: payload.activeScheduleId,
        etag: responseEtag,
        tariffs: payload.tariffs,
        error: null
      };

      emitChange();
      return state;
    } catch (err) {
      if (disposed) return state;

      const errorMessage = err instanceof Error ? err.message : String(err);
      const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;

      state = {
        ...state,
        networkCondition: isOffline ? 'OFFLINE' : 'UNREACHABLE',
        dataFreshness: state.tariffs
          ? isScheduleExpired(activeSchedule)
            ? 'CACHE_STALE'
            : 'CACHE_FRESH'
          : 'NO_DATA',
        error: errorMessage
      };

      emitChange();
      scheduleRetry();
      return state;
    } finally {
      if (activeController === controller) {
        activeController = null;
      }
    }
  }

  /**
   * Public sync method. MUST NOT be async to preserve identical Promise reference!
   * @param {boolean} [force=false]
   * @returns {Promise<import('../types/transit').SyncState>}
   */
  function sync(force = false) {
    if (disposed) {
      return Promise.resolve(state);
    }

    if (currentSyncPromise) {
      return currentSyncPromise;
    }

    currentSyncPromise = executeSync(force).finally(() => {
      currentSyncPromise = null;
    });

    return currentSyncPromise;
  }

  return {
    sync,
    getSnapshot() {
      return state;
    },
    /** @param {() => void} listener */
    subscribe(listener) {
      if (disposed) {
        return () => {};
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
      disposed = true;
      if (activeController) {
        activeController.abort();
        activeController = null;
      }
      if (retryTimer != null) {
        scheduler.clearTimeout(retryTimer);
        retryTimer = null;
      }
      listeners.clear();
      currentSyncPromise = null;
    },
    // Exposed for testing
    _scheduleRetry: scheduleRetry
  };
}

export const tariffSyncService = createTariffSyncService();
