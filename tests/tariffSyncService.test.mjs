/**
 * SAFAR — TariffSyncService Integration & Lifecycle Tests
 * Validates synchronous Promise deduplication, offline/corrupt/expired cache handling,
 * precedence/verification protection, and clean timer disposal.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createTariffSyncService } from '../src/services/tariffSyncService.js';

const canonicalTariffs = JSON.parse(
  readFileSync(new URL('../public/data/tariffs.json', import.meta.url), 'utf-8')
);

function createVerifiedSchedule(overrides = {}) {
  const schedule = structuredClone(canonicalTariffs);
  schedule.activeScheduleId = 'SO-VERIFIED-2026';
  schedule.effectiveFrom = '2026-05-01T00:00:00Z';
  schedule.tariffs['e-rickshaw'] = {
    ...schedule.tariffs['e-rickshaw'],
    verificationStatus: 'verified',
    officialSourceUrl: 'https://law.jk.gov.in/LnJNotSRO_SO.php',
    scheduleReference: 'Schedule I, Item 1',
    verifiedBy: 'qa-reviewer',
    verifiedAt: '2026-05-02T10:00:00Z',
    sourceFileHash: 'sha256:test'
  };
  return { ...schedule, ...overrides };
}

function createMockStorage(initialData = {}) {
  const store = new Map(Object.entries(initialData));
  return {
    getItem: (key) => store.get(key) || null,
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear()
  };
}

test('TariffSyncService — Contract & Lifecycle Verification', async (t) => {
  await t.test('Promise deduplication: concurrent sync() calls return the identical Promise reference', () => {
    const mockStorage = createMockStorage();
    const originalFetch = globalThis.fetch;
    globalThis.fetch = () =>
      new Promise((resolve) =>
        setTimeout(() => {
          resolve({
            ok: true,
            json: async () => ({})
          });
        }, 50)
      );

    const service = createTariffSyncService({
      storage: mockStorage,
      endpoint: '/test-tariffs.json'
    });

    try {
      const p1 = service.sync();
      const p2 = service.sync();
      assert.equal(p1, p2, 'Concurrent sync() invocations must return the exact same Promise instance');
    } finally {
      service.dispose();
      globalThis.fetch = originalFetch;
    }
  });

  await t.test('Clean lifecycle: dispose() halts retry timers and clears subscriptions', () => {
    let timerCleared = false;
    const fakeScheduler = {
      setTimeout: (fn, ms) => setTimeout(fn, ms),
      clearTimeout: (id) => {
        timerCleared = true;
        clearTimeout(id);
      }
    };

    const service = createTariffSyncService({
      storage: createMockStorage(),
      scheduler: fakeScheduler
    });

    service._scheduleRetry();
    service.dispose();

    assert.equal(timerCleared, true, 'dispose() must clear pending retry timers');
  });

  await t.test('Cache fallback: loads valid schedule from storage on startup', () => {
    const mockStorage = createMockStorage({
      safar_tariff_schedule_v1: JSON.stringify(canonicalTariffs)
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
      safar_tariff_schedule_v1: '{invalid-json'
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
      safar_tariff_schedule_v1: JSON.stringify(expired)
    });

    const service = createTariffSyncService({ storage: mockStorage });
    const snapshot = service.getSnapshot();

    assert.equal(snapshot.dataFreshness, 'CACHE_STALE');
    service.dispose();
  });

  await t.test('Incoming unverified schedule cannot overwrite an active verified schedule', async () => {
    const verified = createVerifiedSchedule();
    const mockStorage = createMockStorage({
      safar_tariff_schedule_v1: JSON.stringify(verified)
    });

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => ({
      ok: true,
      headers: { get: () => '"new-etag"' },
      json: async () => canonicalTariffs
    });

    const service = createTariffSyncService({ storage: mockStorage });
    try {
      const result = await service.sync(true);
      assert.equal(result.activeScheduleId, 'SO-VERIFIED-2026');
      assert.ok(result.error && result.error.includes('Rejected unverified tariff schedule'));
    } finally {
      service.dispose();
      globalThis.fetch = originalFetch;
    }
  });
});
