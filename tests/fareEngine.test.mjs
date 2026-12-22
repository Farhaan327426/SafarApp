/**
 * SAFAR — Fare Engine Golden & Fail-Closed Tests
 * Validates deterministic integer-paise fare calculation and fail-closed verification rules.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateStatutoryFare } from '../src/services/fareEngine.js';
import { useFareCalculator } from '../src/hooks/useFareCalculator.js';

const VERIFIED_BASE = {
  currency: 'INR',
  verificationStatus: 'verified',
  serviceModel: 'stage_carriage',
  chargeBasis: 'per_passenger',
  applicableCategoryLabel: 'Verified Test Vehicle',
  applicableGeography: ['Kashmir', 'Jammu', 'both'],
  notificationNumber: 'S.O. 126',
  notificationDate: '2026-04-29',
  officialSourceUrl: 'https://law.jk.gov.in/LnJNotSRO_SO.php',
  scheduleReference: 'Schedule I',
  effectiveFrom: '2026-05-01T00:00:00Z',
  effectiveTo: null,
  verifiedBy: 'qa-reviewer',
  verifiedAt: '2026-05-02T10:00:00Z',
  sourceFileHash: 'sha256:test'
};

test('Statutory Fare Engine — Electric Vehicle Tariffs', async (t) => {
  const eAutoTariff = {
    calculationType: 'FIRST_KM_PLUS_SUBSEQUENT',
    firstKm: 25,
    subsequentKm: 20
  };

  const eRickshawTariff = {
    calculationType: 'PER_KM',
    perKm: 15
  };

  await t.test('E-Auto: integer kilometre milestones (₹25 1st km + ₹20 subsequent)', () => {
    assert.equal(calculateStatutoryFare(eAutoTariff, 1), 25);
    assert.equal(calculateStatutoryFare(eAutoTariff, 2), 45);
    assert.equal(calculateStatutoryFare(eAutoTariff, 3), 65);
    assert.equal(calculateStatutoryFare(eAutoTariff, 5), 105);
  });

  await t.test('E-Rickshaw: flat ₹15 per kilometre', () => {
    assert.equal(calculateStatutoryFare(eRickshawTariff, 1), 15);
    assert.equal(calculateStatutoryFare(eRickshawTariff, 2), 30);
    assert.equal(calculateStatutoryFare(eRickshawTariff, 3), 45);
    assert.equal(calculateStatutoryFare(eRickshawTariff, 10), 150);
  });

  await t.test('Fractional Distance Policy: pro-rata subsequent km rounded to nearest Rupee', () => {
    assert.equal(calculateStatutoryFare(eAutoTariff, 1.2), 29);
    assert.equal(calculateStatutoryFare(eAutoTariff, 0.5), 25);
    assert.equal(calculateStatutoryFare(eRickshawTariff, 2.5), 38);
  });
});

test('Statutory Fare Engine — Discriminated Rate Models', async (t) => {
  await t.test('BASE_PLUS_PER_KM: Contract Taxi Sedan (base ₹120 + ₹18/km)', () => {
    const sedanTariff = {
      calculationType: 'BASE_PLUS_PER_KM',
      baseFare: 120,
      perKm: 18
    };

    assert.equal(calculateStatutoryFare(sedanTariff, 10), 300);
    assert.equal(calculateStatutoryFare(sedanTariff, 25), 570);
  });

  await t.test('MIN_PLUS_PER_KM: Mini-Bus Matador (min ₹10, ₹2.2/km)', () => {
    const miniBusTariff = {
      calculationType: 'MIN_PLUS_PER_KM',
      minFare: 10,
      perKm: 2.2
    };

    assert.equal(calculateStatutoryFare(miniBusTariff, 2), 10);
    assert.equal(calculateStatutoryFare(miniBusTariff, 10), 22);
  });

  await t.test('TERRAIN_RATE: Big Bus with authoritative statutory terrain rates', () => {
    const busTariff = {
      calculationType: 'TERRAIN_RATE',
      minFare: 12,
      ratesByTerrain: {
        'kashmir-plain': 1.65,
        'kashmir-hill': 1.95,
        'jammu-plain': 1.35,
        'jammu-hill': 1.90
      }
    };

    assert.equal(calculateStatutoryFare(busTariff, 10, 'kashmir-plain'), 17);
    assert.equal(calculateStatutoryFare(busTariff, 10, 'kashmir-hill'), 20);
    assert.equal(calculateStatutoryFare(busTariff, 10, 'jammu-plain'), 14);
    assert.equal(calculateStatutoryFare(busTariff, 10, 'jammu-hill'), 19);
    assert.equal(calculateStatutoryFare(busTariff, 3, 'jammu-plain'), 12);

    assert.throws(
      () => calculateStatutoryFare(busTariff, 10, 'unregistered-terrain'),
      /\[FARE_ENGINE\] No statutory terrain rate for 'unregistered-terrain'\./
    );
  });

  await t.test('Input Validation & Safety Contract: non-positive or unverified returns null', () => {
    const tariff = { calculationType: 'PER_KM', perKm: 15 };
    assert.equal(calculateStatutoryFare(tariff, 0), null);
    assert.equal(calculateStatutoryFare(tariff, -5), null);
    assert.equal(calculateStatutoryFare(tariff, NaN), null);
    assert.equal(calculateStatutoryFare(null, 10), null);

    // Fail closed when TariffEntry carries non-verified verificationStatus
    assert.equal(
      calculateStatutoryFare({ ...tariff, verificationStatus: 'needs_review' }, 10),
      null
    );
  });
});

test('Fare Calculator Safety Contract — Fail-Closed Guarantee', async (t) => {
  await t.test('Hard-disable contract: displayFare is strictly null when enabled is false', () => {
    const disabledResult = useFareCalculator({
      vehicle: { key: 'e-auto', name: 'E-Auto' },
      distance: 10,
      from: 'Lal Chowk',
      to: 'Hazratbal',
      enabled: false
    });
    assert.equal(disabledResult.displayFare, null);
    assert.equal(disabledResult.fareParts.isViable, false);
  });

  await t.test('Fail-closed: needs_review or missing tariffEntry returns null displayFare even when enabled', () => {
    const missingResult = useFareCalculator({
      vehicle: { key: 'e-auto', name: 'E-Auto' },
      distance: 10,
      from: 'Lal Chowk',
      to: 'Hazratbal',
      tariffEntry: null,
      enabled: true
    });
    assert.equal(missingResult.displayFare, null);
    assert.equal(missingResult.fareState, 'TARIFF_UNAVAILABLE');

    const needsReviewResult = useFareCalculator({
      vehicle: { key: 'e-auto', name: 'E-Auto' },
      distance: 10,
      from: 'Lal Chowk',
      to: 'Hazratbal',
      tariffEntry: {
        ...VERIFIED_BASE,
        calculationType: 'FIRST_KM_PLUS_SUBSEQUENT',
        firstKm: 25,
        subsequentKm: 20,
        verificationStatus: 'needs_review'
      },
      enabled: true
    });
    assert.equal(needsReviewResult.displayFare, null);
    assert.equal(needsReviewResult.fareState, 'NEEDS_REVIEW');
  });

  await t.test('TERRAIN_RATE passes full terrainRegion key cleanly when verified', () => {
    const busResult = useFareCalculator({
      vehicle: { key: 'private-bus', name: 'Big Passenger Bus', isPerSeat: true, capacity: 45 },
      distance: 51,
      terrainRegion: 'kashmir-hill',
      from: 'Srinagar',
      to: 'Gulmarg',
      tariffEntry: {
        ...VERIFIED_BASE,
        calculationType: 'TERRAIN_RATE',
        minFare: 12,
        ratesByTerrain: {
          'kashmir-plain': 1.65,
          'kashmir-hill': 1.95,
          'jammu-plain': 1.35,
          'jammu-hill': 1.90
        }
      },
      enabled: true,
      asOfDate: new Date('2026-06-01T00:00:00Z')
    });
    assert.equal(busResult.fareState, 'FARE_AVAILABLE');
    assert.equal(busResult.displayFare, Math.round(51 * 1.95));
  });
});
