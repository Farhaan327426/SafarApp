// @ts-check
/**
 * SAFAR — Tariff Synchronization Service
 * External Store with synchronous Promise deduplication, offline cache fallback,
 * precedence/verification protection, ETag checks, and lifecycle disposal.
 */

import { validateTariffSchedule, countVerifiedTariffs } from './tariffValidator.js';
import { resolvePrecedence } from './tariffComparator.js';

const STORAGE_KEY = 'safar_tariff_schedule_v1';
const RETRY_DELAY_MS = 5 * 1000; // 5 seconds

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

  /** @type {any} */
  let retryTimer = null;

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
    for (const listener of listeners) {
      listener();
    }
  }

  function scheduleRetry() {
    if (retryTimer != null) return;
    retryTimer = scheduler.setTimeout(() => {
      retryTimer = null;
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

    try {
      /** @type {Record<string, string>} */
      const headers = { Accept: 'application/json' };
      if (!force && state.etag) {
        headers['If-None-Match'] = state.etag;
      }

      const res = await fetch(endpoint, {
        cache: force ? 'reload' : 'default',
        headers
      });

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
      const validation = validateTariffSchedule(payload);

      if (!validation.isValid) {
        throw new Error(`Invalid tariff schema: ${validation.errors.join('; ')}`);
      }

      // Guard against overwriting an existing verified schedule with an older or less-verified dataset
      if (activeSchedule) {
        const currentVerifiedCount = countVerifiedTariffs(activeSchedule.tariffs);
        const incomingVerifiedCount = countVerifiedTariffs(payload.tariffs);

        if (currentVerifiedCount > 0 && incomingVerifiedCount === 0) {
          throw new Error('Rejected unverified tariff schedule: cannot replace verified schedule.');
        }

        const precedence = resolvePrecedence(activeSchedule, payload);
        if (precedence === 'CURRENT_SUPERSEDES') {
          throw new Error('Rejected stale tariff schedule: current schedule has later effective precedence.');
        }
      }

      const responseEtag = typeof res.headers?.get === 'function' ? res.headers.get('etag') : null;
      const now = Date.now();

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
    }
  }

  /**
   * Public sync method. MUST NOT be async to preserve identical Promise reference!
   * @param {boolean} [force=false]
   * @returns {Promise<import('../types/transit').SyncState>}
   */
  function sync(force = false) {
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
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    dispose() {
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
