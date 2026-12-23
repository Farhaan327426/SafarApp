/**
 * SAFAR — TariffSyncService Integration & Lifecycle Tests
 * Validates synchronous Promise deduplication, AbortController/disposal safety,
 * listener cleanup, offline/corrupt/expired/304/HTTP-500 cache handling,
 * stale-precedence rejection, and per-vehicle downgrade/revocation rules.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTariffSyncService } from '../src/services/tariffSyncService.js';

const STORAGE_KEY = 'safar_tariff_schedule_v1';

const canonicalTariffs = JSON.parse(
  readFileSync(new URL('../public/data/tariffs.json', import.meta.url), 'utf-8')
);

function makeVerifiedEntry(baseEntry, overrides = {}) {
  return {
    ...baseEntry,
    verificationStatus: 'verified',
    officialSourceUrl: 'https://law.jk.gov.in/LnJNotSRO_SO.php',
    scheduleReference: 'Schedule I, Item 1',
    verifiedBy: 'qa-reviewer',
    verifiedAt: '2026-05-02T10:00:00Z',
    sourceFileHash: 'sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
    ...overrides
  };
}

function createVerifiedSchedule(vehicleIds = ['e-rickshaw'], overrides = {}) {
  const schedule = structuredClone(canonicalTariffs);
  schedule.activeScheduleId = 'SO-VERIFIED-2026';
  schedule.effectiveFrom = '2026-05-01T00:00:00Z';
  for (const id of vehicleIds) {
    schedule.tariffs[id] = makeVerifiedEntry(schedule.tariffs[id]);
  }
  return { ...schedule, ...overrides };
}

function createMockStorage(initialData = {}) {
  const store = new Map(Object.entries(initialData));
  let setCalls = 0;
  return {
    getItem: (key) => store.get(key) || null,
    setItem: (key, val) => {
      setCalls += 1;
      store.set(key, String(val));
    },
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
    getSetCalls: () => setCalls,
    getRaw: (key) => store.get(key) || null
  };
}

function createFakeScheduler() {
  let nextId = 1;
  let scheduled = 0;
  let cleared = 0;
  const timers = new Map();
  return {
    scheduler: {
      setTimeout: (fn) => {
        const id = nextId++;
        scheduled += 1;
        timers.set(id, fn);
        return id;
      },
      clearTimeout: (id) => {
        if (timers.delete(id)) cleared += 1;
      }
    },
    getScheduled: () => scheduled,
    getCleared: () => cleared,
    getPending: () => timers.size
  };
}

function withMockedNavigatorOnline(onlineValue, fn) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const mockNav = { onLine: onlineValue };
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: mockNav
  });
  return Promise.resolve()
    .then(fn)
    .finally(() => {
      if (descriptor) {
        Object.defineProperty(globalThis, 'navigator', descriptor);
      }
    });
}

test('TariffSyncService — Contract & Lifecycle Verification', async (t) => {
  await t.test('Promise deduplication: concurrent sync() calls share one Promise and one fetch', async () => {
    const mockStorage = createMockStorage();
    const fake = createFakeScheduler();
    const originalFetch = globalThis.fetch;
    let fetchCalls = 0;
    let releaseFetch;

    globalThis.fetch = () => {
      fetchCalls += 1;
      return new Promise((resolve) => {
        releaseFetch = () =>
          resolve({
            ok: true,
            headers: { get: () => '"etag-1"' },
            json: async () => canonicalTariffs
          });
      });
    };

    const service = createTariffSyncService({
      storage: mockStorage,
      scheduler: fake.scheduler,
      endpoint: '/test-tariffs.json'
    });

    try {
      const p1 = service.sync();
      const p2 = service.sync();
      assert.equal(p1, p2, 'Concurrent sync() invocations must return the exact same Promise instance');
      assert.equal(fetchCalls, 1, 'Concurrent sync() invocations must issue only one fetch');

      releaseFetch();
      const res = await p1;
      assert.equal(res.dataFreshness, 'CACHE_FRESH');
      assert.equal(mockStorage.getSetCalls(), 1);
    } finally {
      service.dispose();
      globalThis.fetch = originalFetch;
    }
  });

  await t.test('Disposal aborts in-flight fetch and prevents late timers, writes, and notifications', async () => {
    const mockStorage = createMockStorage();
    const fake = createFakeScheduler();
    const originalFetch = globalThis.fetch;
    let capturedSignal = null;
    let releaseFetch;
    let listenerCalls = 0;

    globalThis.fetch = (_url, init) => {
      capturedSignal = init?.signal ?? null;
      return new Promise((resolve) => {
        releaseFetch = () =>
          resolve({
            ok: true,
            headers: { get: () => '"etag-late"' },
            json: async () => canonicalTariffs
          });
      });
    };

    const service = createTariffSyncService({
      storage: mockStorage,
      scheduler: fake.scheduler
    });
    service.subscribe(() => {
      listenerCalls += 1;
    });

    try {
      const inflight = service.sync(true);
      assert.ok(capturedSignal, 'fetch must receive an AbortSignal');
      assert.equal(capturedSignal.aborted, false);

      service.dispose();
      assert.equal(capturedSignal.aborted, true, 'dispose() must abort the in-flight request');

      // Calling _scheduleRetry after dispose must be a no-op
      service._scheduleRetry();
      assert.equal(fake.getScheduled(), 0, 'dispose() must block subsequent retry scheduling');

      // Releasing fetch after dispose must not write storage, notify listeners, or start timers
      releaseFetch();
      await inflight;

      assert.equal(mockStorage.getSetCalls(), 0, 'No storage write allowed after dispose()');
      assert.equal(listenerCalls, 0, 'No listener notification allowed after dispose()');
      assert.equal(fake.getScheduled(), 0, 'No retry timer allowed after dispose()');
    } finally {
      globalThis.fetch = originalFetch;
    }
  });

  await t.test('Clean lifecycle: dispose() clears pending retry timers and unsubscribes listeners', () => {
    const fake = createFakeScheduler();
    const service = createTariffSyncService({
      storage: createMockStorage(),
      scheduler: fake.scheduler
    });

    let notified = 0;
    service.subscribe(() => {
      notified += 1;
    });

    service._scheduleRetry();
    assert.equal(fake.getPending(), 1);

    service.dispose();
    assert.equal(fake.getCleared(), 1, 'dispose() must clear pending retry timers');
    assert.equal(fake.getPending(), 0);
    assert.equal(notified, 0);
  });

  await t.test('Cache fallback: loads valid schedule from storage on startup', () => {
    const mockStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(canonicalTariffs)
    });

    const service = createTariffSyncService({ storage: mockStorage });
    const snapshot = service.getSnapshot();

    assert.equal(snapshot.dataFreshness, 'CACHE_FRESH');
    assert.equal(snapshot.activeScheduleId, canonicalTariffs.activeScheduleId);
    assert.notEqual(snapshot.tariffs, null);
    service.dispose();
  });

  await t.test('Corrupt cache is ignored safely and defaults to NO_DATA', () => {
    const mockStorage = createMockStorage({
      [STORAGE_KEY]: '{invalid-json'
    });

    const service = createTariffSyncService({ storage: mockStorage });
    const snapshot = service.getSnapshot();

    assert.equal(snapshot.dataFreshness, 'NO_DATA');
    assert.equal(snapshot.tariffs, null);
    service.dispose();
  });

  await t.test('Expired cached schedule is flagged as CACHE_STALE', () => {
    const expired = structuredClone(canonicalTariffs);
    expired.validUntil = '2020-01-01T00:00:00Z';

    const mockStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(expired)
    });

    const service = createTariffSyncService({ storage: mockStorage });
    const snapshot = service.getSnapshot();

    assert.equal(snapshot.dataFreshness, 'CACHE_STALE');
    service.dispose();
  });

  await t.test('304 Not Modified sends If-None-Match and refreshes lastSyncedAt without overwriting cache', async () => {
    const cached = { ...canonicalTariffs, etag: '"etag-abc"' };
    const mockStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(cached)
    });
    const originalFetch = globalThis.fetch;
    let sentHeader = null;

    globalThis.fetch = async (_url, init) => {
      sentHeader = init?.headers?.['If-None-Match'] ?? null;
      return { status: 304, ok: false };
    };

    const service = createTariffSyncService({ storage: mockStorage });
    try {
      const result = await service.sync(false);
      assert.equal(sentHeader, '"etag-abc"');
      assert.equal(result.networkCondition, 'ONLINE');
      assert.equal(result.dataFreshness, 'CACHE_FRESH');
      assert.equal(result.error, null);
      assert.ok(typeof result.lastSyncedAt === 'number');
      assert.equal(mockStorage.getSetCalls(), 0, '304 must not rewrite storage');
    } finally {
      service.dispose();
      globalThis.fetch = originalFetch;
    }
  });

  await t.test('HTTP 500 transitions to UNREACHABLE, keeps cache, and schedules retry', async () => {
    const mockStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(canonicalTariffs)
    });
    const fake = createFakeScheduler();
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async () => ({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error'
    });

    const service = createTariffSyncService({
      storage: mockStorage,
      scheduler: fake.scheduler
    });

    try {
      const result = await service.sync(true);
      assert.equal(result.networkCondition, 'UNREACHABLE');
      assert.equal(result.dataFreshness, 'CACHE_FRESH');
      assert.equal(result.activeScheduleId, canonicalTariffs.activeScheduleId);
      assert.ok(result.error && result.error.includes('HTTP 500'));
      assert.equal(fake.getScheduled(), 1, 'Failed sync must schedule a retry');
      assert.equal(mockStorage.getSetCalls(), 0);
    } finally {
      service.dispose();
      globalThis.fetch = originalFetch;
    }
  });

  await t.test('Offline mode skips fetch and preserves cached data', async () => {
    const mockStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(canonicalTariffs)
    });
    const originalFetch = globalThis.fetch;
    let fetchCalls = 0;
    globalThis.fetch = async () => {
      fetchCalls += 1;
      throw new Error('Should not fetch while offline');
    };

    await withMockedNavigatorOnline(false, async () => {
      const service = createTariffSyncService({ storage: mockStorage });
      try {
        const result = await service.sync(true);
        assert.equal(fetchCalls, 0);
        assert.equal(result.networkCondition, 'OFFLINE');
        assert.equal(result.dataFreshness, 'CACHE_FRESH');
        assert.equal(result.error, 'Network offline');
      } finally {
        service.dispose();
      }
    });

    globalThis.fetch = originalFetch;
  });

  await t.test('Stale schedule (CURRENT_SUPERSEDES) is rejected without overwriting storage', async () => {
    const current = createVerifiedSchedule(['e-rickshaw'], {
      activeScheduleId: 'SO-CURRENT-2026',
      effectiveFrom: '2026-06-01T00:00:00Z',
      amendmentSequence: 2
    });
    const stale = createVerifiedSchedule(['e-rickshaw'], {
      activeScheduleId: 'SO-OLDER-2026',
      effectiveFrom: '2026-05-01T00:00:00Z',
      amendmentSequence: 1
    });

    const mockStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(current)
    });
    const fake = createFakeScheduler();
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async () => ({
      ok: true,
      headers: { get: () => '"etag-old"' },
      json: async () => stale
    });

    const service = createTariffSyncService({
      storage: mockStorage,
      scheduler: fake.scheduler
    });
    try {
      const result = await service.sync(true);
      assert.equal(result.activeScheduleId, 'SO-CURRENT-2026');
      assert.ok(result.error && result.error.includes('Rejected stale tariff schedule'));
      assert.equal(mockStorage.getSetCalls(), 0, 'Rejected schedule must not overwrite localStorage');
    } finally {
      service.dispose();
      globalThis.fetch = originalFetch;
    }
  });

  await t.test('Per-vehicle downgrade is rejected even when total verified count stays equal', async () => {
    // Active has 1 verified (e-rickshaw); incoming swaps it for 1 verified (e-auto) without revoking e-rickshaw
    const active = createVerifiedSchedule(['e-rickshaw'], {
      activeScheduleId: 'SO-VERIFIED-A',
      effectiveFrom: '2026-05-01T00:00:00Z',
      amendmentSequence: 1
    });
    const swapped = createVerifiedSchedule(['e-auto'], {
      activeScheduleId: 'SO-VERIFIED-B',
      effectiveFrom: '2026-06-01T00:00:00Z',
      amendmentSequence: 2
    });

    const mockStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(active)
    });
    const fake = createFakeScheduler();
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async () => ({
      ok: true,
      headers: { get: () => '"etag-swap"' },
      json: async () => swapped
    });

    const service = createTariffSyncService({
      storage: mockStorage,
      scheduler: fake.scheduler
    });
    try {
      const result = await service.sync(true);
      assert.equal(result.activeScheduleId, 'SO-VERIFIED-A');
      assert.ok(result.error && result.error.includes("e-rickshaw"));
      assert.ok(result.error && result.error.includes('explicit revocation'));
      assert.equal(mockStorage.getSetCalls(), 0, 'Rejected swap must not overwrite localStorage');
    } finally {
      service.dispose();
      globalThis.fetch = originalFetch;
    }
  });

  await t.test('Explicit per-vehicle revocation allows withdrawing a verified tariff', async () => {
    const active = createVerifiedSchedule(['e-rickshaw'], {
      activeScheduleId: 'SO-VERIFIED-1',
      effectiveFrom: '2026-05-01T00:00:00Z',
      amendmentSequence: 1
    });
    const revoked = createVerifiedSchedule([], {
      activeScheduleId: 'SO-REVOKED-2',
      effectiveFrom: '2026-06-01T00:00:00Z',
      amendmentSequence: 2
    });
    revoked.tariffs['e-rickshaw'] = {
      ...revoked.tariffs['e-rickshaw'],
      verificationStatus: 'superseded',
      revocationReason: 'Withdrawn pending corrigendum notification',
      revokedAt: '2026-06-01T00:00:00Z'
    };

    const mockStorage = createMockStorage({
      [STORAGE_KEY]: JSON.stringify(active)
    });
    const originalFetch = globalThis.fetch;

    globalThis.fetch = async () => ({
      ok: true,
      headers: { get: () => '"etag-revoked"' },
      json: async () => revoked
    });

    const service = createTariffSyncService({ storage: mockStorage });
    try {
      const result = await service.sync(true);
      assert.equal(result.activeScheduleId, 'SO-REVOKED-2');
      assert.equal(result.error, null);
      assert.equal(result.tariffs['e-rickshaw'].verificationStatus, 'superseded');
      assert.equal(mockStorage.getSetCalls(), 1);
    } finally {
      service.dispose();
      globalThis.fetch = originalFetch;
    }
  });
});
