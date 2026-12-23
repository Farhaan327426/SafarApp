/**
 * SAFAR — Tariff Engine, Provenance Verification & Validator Tests
 * Validates canonical tariffs.json, fail-closed verification rules, and comparator logic.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  validateTariffSchedule,
  verifyTariffEntry,
  countVerifiedTariffs
} from '../src/services/tariffValidator.js';
import { compareTariffSchedules, resolvePrecedence } from '../src/services/tariffComparator.js';
import { getVehicleReconciliationSheet } from '../src/data/vehicleRegistry.js';

const canonicalTariffs = JSON.parse(
  readFileSync(new URL('../public/data/tariffs.json', import.meta.url), 'utf-8')
);

test('Tariff Schedule Schema & Data Integrity', async (t) => {
  await t.test('Canonical public/data/tariffs.json passes schema validation cleanly', () => {
    const result = validateTariffSchedule(canonicalTariffs);
    assert.equal(result.isValid, true, `Validation failed: ${result.errors.join(', ')}`);
    assert.equal(result.errors.length, 0);
  });

  await t.test('All 14 canonical vehicles are present and default to needs_review until PDF verified', () => {
    const expected = [
      'e-rickshaw',
      'e-auto',
      'auto',
      'tata-magic',
      'mini-bus',
      'private-bus',
      'shared-cab',
      'taxi-sedan',
      'taxi-suv',
      'taxi-maxi-base',
      'taxi-medium',
      'ac-coach',
      'force-traveler',
      'vikram-tempo'
    ];

    for (const vId of expected) {
      const entry = canonicalTariffs.tariffs[vId];
      assert.ok(entry, `Missing vehicle: ${vId}`);
      assert.equal(entry.currency, 'INR');
      assert.equal(entry.verificationStatus, 'needs_review', `${vId} must be needs_review until Gazette PDF verified`);
      assert.ok(entry.provenance, `Missing provenance for: ${vId}`);
    }

    assert.equal(countVerifiedTariffs(canonicalTariffs.tariffs), 0);
  });

  await t.test('Reconciliation sheet covers all 14 canonical categories cleanly', () => {
    const sheet = getVehicleReconciliationSheet(canonicalTariffs.tariffs);
    assert.equal(sheet.length, 14);
    for (const row of sheet) {
      assert.equal(row.publicStatus, 'needs_review');
      assert.ok(row.legalCategory.length > 0);
      assert.ok(row.serviceModel.length > 0);
    }
  });

  await t.test('Validator rejects verified entries missing official source URL or citations', () => {
    const invalidVerified = structuredClone(canonicalTariffs);
    invalidVerified.tariffs['e-auto'].verificationStatus = 'verified';

    const res = validateTariffSchedule(invalidVerified);
    assert.equal(res.isValid, false);
    assert.ok(res.errors.some((e) => e.includes('marked verified but failed verification check')));
  });

  await t.test('Validator catches invalid calculation models and negative rates', () => {
    const malformed = structuredClone(canonicalTariffs);
    malformed.tariffs['e-auto'].firstKm = -10;

    const res = validateTariffSchedule(malformed);
    assert.equal(res.isValid, false);
    assert.ok(res.errors.some((e) => e.includes('positive firstKm')));
  });

  await t.test('Validator rejects missing vehicle entries', () => {
    const incomplete = structuredClone(canonicalTariffs);
    delete incomplete.tariffs['taxi-suv'];

    const res = validateTariffSchedule(incomplete);
    assert.equal(res.isValid, false);
    assert.ok(res.errors.some((e) => e.includes('missing entry for vehicle: taxi-suv')));
  });

  await t.test('Validator rejects PENDING entries marked as verified', () => {
    const invalidPending = structuredClone(canonicalTariffs);
    invalidPending.tariffs['taxi-medium'].verificationStatus = 'verified';

    const res = validateTariffSchedule(invalidPending);
    assert.equal(res.isValid, false);
    assert.ok(res.errors.some((e) => e.includes('cannot be verified without a rate model')));
  });
});

test('Runtime Tariff Verification Gate (Fail-Closed)', async (t) => {
  const verifiedTemplate = {
    calculationType: 'FIRST_KM_PLUS_SUBSEQUENT',
    currency: 'INR',
    firstKm: 25,
    subsequentKm: 20,
    verificationStatus: 'verified',
    serviceModel: 'contract_carriage',
    chargeBasis: 'first_km_plus_subsequent',
    applicableCategoryLabel: 'E-Auto Rickshaw',
    applicableGeography: ['Kashmir', 'Jammu'],
    notificationNumber: 'S.O. 126',
    notificationDate: '2026-04-29',
    officialSourceUrl: 'https://law.jk.gov.in/LnJNotSRO_SO.php',
    scheduleReference: 'Schedule I, Para 2',
    effectiveFrom: '2026-05-01T00:00:00Z',
    effectiveTo: null,
    verifiedBy: 'qa-reviewer',
    verifiedAt: '2026-05-02T10:00:00Z',
    sourceFileHash: 'sha256:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
  };

  await t.test('Accepts complete verified entry within effective period and geography scope', () => {
    const res = verifyTariffEntry(verifiedTemplate, {
      asOfDate: new Date('2026-06-01T00:00:00Z'),
      geography: 'Kashmir'
    });
    assert.equal(res.isVerified, true);
  });

  await t.test('Rejects draft, needs_review, superseded, and rejected entries', () => {
    for (const status of ['draft', 'needs_review', 'superseded', 'rejected']) {
      const candidate = { ...verifiedTemplate, verificationStatus: status };
      const res = verifyTariffEntry(candidate, { asOfDate: new Date('2026-06-01T00:00:00Z') });
      assert.equal(res.isVerified, false, `Status ${status} must fail closed`);
    }
  });

  await t.test('Rejects expired tariff after effectiveTo date', () => {
    const expired = { ...verifiedTemplate, effectiveTo: '2026-05-15T00:00:00Z' };
    const res = verifyTariffEntry(expired, { asOfDate: new Date('2026-06-01T00:00:00Z') });
    assert.equal(res.isVerified, false);
    assert.equal(res.reasonCode, 'TARIFF_EXPIRED');
  });

  await t.test('Rejects out-of-scope geography', () => {
    const jammuOnly = { ...verifiedTemplate, applicableGeography: ['Jammu'] };
    const res = verifyTariffEntry(jammuOnly, {
      asOfDate: new Date('2026-06-01T00:00:00Z'),
      geography: 'Kashmir'
    });
    assert.equal(res.isVerified, false);
    assert.equal(res.reasonCode, 'OUT_OF_GEOGRAPHY_SCOPE');
  });

  await t.test('Rejects missing verifiedBy or invalid/missing sourceFileHash', () => {
    const noReviewer = { ...verifiedTemplate, verifiedBy: null };
    const r1 = verifyTariffEntry(noReviewer, { asOfDate: new Date('2026-06-01T00:00:00Z') });
    assert.equal(r1.isVerified, false);
    assert.equal(r1.reasonCode, 'MISSING_VERIFIED_BY');

    const badHash = { ...verifiedTemplate, sourceFileHash: 'sha256:short' };
    const r2 = verifyTariffEntry(badHash, { asOfDate: new Date('2026-06-01T00:00:00Z') });
    assert.equal(r2.isVerified, false);
    assert.equal(r2.reasonCode, 'MISSING_SOURCE_FILE_HASH');
  });

  await t.test('Restricts officialSourceUrl to official government/JKRTC HTTPS hosts', () => {
    const thirdParty = { ...verifiedTemplate, officialSourceUrl: 'https://news.example.com/so-126' };
    const r1 = verifyTariffEntry(thirdParty, { asOfDate: new Date('2026-06-01T00:00:00Z') });
    assert.equal(r1.isVerified, false);
    assert.equal(r1.reasonCode, 'MISSING_OFFICIAL_SOURCE_URL');

    const jkrtc = { ...verifiedTemplate, officialSourceUrl: 'https://www.jksrtc.co.in/contact.php' };
    const r2 = verifyTariffEntry(jkrtc, { asOfDate: new Date('2026-06-01T00:00:00Z') });
    assert.equal(r2.isVerified, true);
  });

  await t.test('Parses date-only effectiveFrom/effectiveTo in IST (+05:30)', () => {
    const istBounded = {
      ...verifiedTemplate,
      effectiveFrom: '2026-05-01',
      effectiveTo: '2026-05-15'
    };

    // 2026-04-30T23:59:59+05:30 is before 2026-05-01T00:00:00+05:30
    assert.equal(
      verifyTariffEntry(istBounded, { asOfDate: new Date('2026-04-30T18:29:59Z') }).reasonCode,
      'NOT_YET_EFFECTIVE'
    );
    // 2026-05-01T00:00:00+05:30 is active
    assert.equal(
      verifyTariffEntry(istBounded, { asOfDate: new Date('2026-04-30T18:30:00Z') }).isVerified,
      true
    );
    // 2026-05-15T23:59:59+05:30 is still active (end-of-day IST)
    assert.equal(
      verifyTariffEntry(istBounded, { asOfDate: new Date('2026-05-15T18:29:59Z') }).isVerified,
      true
    );
    // 2026-05-16T00:00:00+05:30 is expired
    assert.equal(
      verifyTariffEntry(istBounded, { asOfDate: new Date('2026-05-15T18:30:00Z') }).reasonCode,
      'TARIFF_EXPIRED'
    );
  });
});

test('Tariff Comparator & Precedence Resolution', async (t) => {
  const baseSchedule = structuredClone(canonicalTariffs);
  const amendedSchedule = structuredClone(canonicalTariffs);
  amendedSchedule.activeScheduleId = 'SO-126-2026-AMEND-1';
  amendedSchedule.amendmentSequence = 2;
  amendedSchedule.effectiveFrom = '2026-06-01T00:00:00Z';
  amendedSchedule.tariffs['e-rickshaw'].perKm = 16;

  await t.test('Precedence: later effective date supersedes earlier schedule', () => {
    const precedence = resolvePrecedence(baseSchedule, amendedSchedule);
    assert.equal(precedence, 'INCOMING_SUPERSEDES');
  });

  await t.test('Comparator detects CALCULATION_MODEL_CHANGED and TERRAIN_RATE changes', () => {
    const structuralChangeSchedule = structuredClone(canonicalTariffs);
    structuralChangeSchedule.tariffs['taxi-sedan'] = {
      ...canonicalTariffs.tariffs['taxi-sedan'],
      calculationType: 'MIN_PLUS_PER_KM',
      minFare: 120,
      perKm: 18
    };
    structuralChangeSchedule.tariffs['private-bus'].ratesByTerrain['kashmir-hill'] = 2.05;

    const comparison = compareTariffSchedules(baseSchedule, structuralChangeSchedule);
    const sedanDelta = comparison.deltas['taxi-sedan'];
    assert.equal(sedanDelta.type, 'CALCULATION_MODEL_CHANGED');
    assert.equal(sedanDelta.oldCalculationType, 'BASE_PLUS_PER_KM');
    assert.equal(sedanDelta.newCalculationType, 'MIN_PLUS_PER_KM');

    const busDelta = comparison.deltas['private-bus'];
    assert.equal(busDelta.status, 'MODIFIED');
    assert.deepEqual(busDelta.changes['kashmir-hill'], { old: 1.95, new: 2.05 });
  });
});

test('Anti-Fake-Verification Repository Guardrails', async (t) => {
  const legalOrders = JSON.parse(
    readFileSync(new URL('../public/data/legal-orders.json', import.meta.url), 'utf-8')
  );
  const corridors = JSON.parse(
    readFileSync(new URL('../public/data/corridors.json', import.meta.url), 'utf-8')
  );

  await t.test('Every verified tariff in public/data/tariffs.json has full provenance and a reviewed legal order', () => {
    for (const [id, entry] of Object.entries(canonicalTariffs.tariffs)) {
      if (entry.verificationStatus === 'verified') {
        assert.ok(entry.notificationNumber, `${id}: verified tariff missing notificationNumber`);
        assert.ok(entry.notificationDate, `${id}: verified tariff missing notificationDate`);
        assert.ok(entry.officialSourceUrl, `${id}: verified tariff missing officialSourceUrl`);
        assert.ok(entry.scheduleReference, `${id}: verified tariff missing scheduleReference`);
        assert.ok(entry.verifiedBy, `${id}: verified tariff missing verifiedBy`);
        assert.ok(entry.verifiedAt, `${id}: verified tariff missing verifiedAt`);
        assert.match(entry.sourceFileHash || '', /^sha256:[a-f0-9]{64}$/, `${id}: invalid sourceFileHash`);

        const order = legalOrders.orders.find((o) => o.officialNumber === entry.notificationNumber);
        assert.ok(order, `${id}: notification '${entry.notificationNumber}' missing from legal-orders.json`);
        assert.notEqual(order.reviewStatus, 'pending', `${id}: linked order must not be pending`);
      }
    }
  });

  await t.test('Every verified corridor must carry a non-placeholder distanceSource', () => {
    for (const c of corridors) {
      if (c.verified === true) {
        assert.ok(c.distanceSource && c.distanceSource !== 'unverified_placeholder', `${c.id}: verified corridor needs real distanceSource`);
      }
    }
  });

  await t.test('Every legal order tracks supersededBy and quarterly review metadata', () => {
    assert.equal(legalOrders.reviewPolicy?.cadence, 'quarterly');
    assert.match(legalOrders.reviewPolicy?.nextCheckDue || '', /^\d{4}-\d{2}-\d{2}$/);
    for (const o of legalOrders.orders) {
      assert.ok(Object.prototype.hasOwnProperty.call(o, 'supersededBy'), `${o.orderId}: missing supersededBy field`);
      assert.equal(o.reviewCadence, 'quarterly', `${o.orderId}: missing quarterly reviewCadence`);
      assert.match(o.nextReviewDue || '', /^\d{4}-\d{2}-\d{2}$/, `${o.orderId}: invalid nextReviewDue`);
    }
  });
});
