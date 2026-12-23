// @ts-check
/**
 * SAFAR — Pure Statutory Fare Engine
 * Evaluates machine-readable statutory fare models using integer-paise arithmetic
 * to avoid floating-point rounding errors. Enforces fail-closed checks when
 * verificationStatus metadata is present and not 'verified'.
 */

/**
 * Converts INR rupees to integer paise safely.
 * @param {number} rupees
 * @returns {number}
 */
function toPaise(rupees) {
  return Math.round(rupees * 100);
}

/**
 * Multiplies a rupee rate by distance in km using integer-paise scaling and rounds to nearest Rupee.
 * @param {number} distanceKm
 * @param {number} rateRupees
 * @returns {number}
 */
function multiplyDistanceRateToRupees(distanceKm, rateRupees) {
  const distanceMilliKm = Math.round(distanceKm * 1000);
  const ratePaise = toPaise(rateRupees);
  // (distanceMilliKm * ratePaise) gives 1000 * paise = 100_000 * rupees
  return Math.round((distanceMilliKm * ratePaise) / 100000);
}

/**
 * Calculates the statutory maximum chargeable fare.
 *
 * @param {import('../types/transit').FareCalculation | import('../types/transit').TariffEntry} calculation
 * @param {number} distanceKm - Road network distance in kilometres.
 * @param {import('../types/transit').StatutoryTerrainRegion | string} [terrain='kashmir-plain'] - Corridor statutory tariff terrain.
 * @returns {number | null} Total calculated statutory fare in INR rounded to nearest Rupee, or null if inputs invalid or unverified.
 */
export function calculateStatutoryFare(calculation, distanceKm, terrain = 'kashmir-plain') {
  if (
    calculation == null ||
    typeof distanceKm !== 'number' ||
    !Number.isFinite(distanceKm) ||
    distanceKm <= 0
  ) {
    return null;
  }

  // Fail closed if a TariffEntry with verification metadata is passed and not verified
  const maybeEntry = /** @type {any} */ (calculation);
  if (
    typeof maybeEntry.verificationStatus === 'string' &&
    maybeEntry.verificationStatus !== 'verified'
  ) {
    return null;
  }

  switch (calculation.calculationType) {
    case 'PER_KM': {
      if (typeof calculation.perKm !== 'number' || calculation.perKm <= 0) return null;
      return multiplyDistanceRateToRupees(distanceKm, calculation.perKm);
    }

    case 'FIRST_KM_PLUS_SUBSEQUENT': {
      const { firstKm, subsequentKm } = calculation;
      if (
        typeof firstKm !== 'number' ||
        firstKm <= 0 ||
        typeof subsequentKm !== 'number' ||
        subsequentKm <= 0
      ) {
        return null;
      }
      if (distanceKm <= 1.0) {
        return Math.round(firstKm);
      }
      const subsequentDistance = distanceKm - 1.0;
      const firstPaise = toPaise(firstKm);
      const subMilliKm = Math.round(subsequentDistance * 1000);
      const subRatePaise = toPaise(subsequentKm);
      const totalPaise = firstPaise + Math.round((subMilliKm * subRatePaise) / 1000);
      return Math.round(totalPaise / 100);
    }

    case 'BASE_PLUS_PER_KM': {
      const { baseFare, perKm } = calculation;
      if (
        typeof baseFare !== 'number' ||
        baseFare < 0 ||
        typeof perKm !== 'number' ||
        perKm <= 0
      ) {
        return null;
      }
      const basePaise = toPaise(baseFare);
      const distMilliKm = Math.round(distanceKm * 1000);
      const ratePaise = toPaise(perKm);
      const totalPaise = basePaise + Math.round((distMilliKm * ratePaise) / 1000);
      return Math.round(totalPaise / 100);
    }

    case 'MIN_PLUS_PER_KM': {
      const { minFare, perKm } = calculation;
      if (
        typeof minFare !== 'number' ||
        minFare <= 0 ||
        typeof perKm !== 'number' ||
        perKm <= 0
      ) {
        return null;
      }
      const calculated = multiplyDistanceRateToRupees(distanceKm, perKm);
      return Math.max(Math.round(minFare), calculated);
    }

    case 'TERRAIN_RATE': {
      const { minFare, ratesByTerrain } = calculation;
      if (typeof minFare !== 'number' || minFare <= 0 || !ratesByTerrain) return null;
      const rate = /** @type {Record<string, number>} */ (ratesByTerrain)[terrain];
      if (typeof rate !== 'number' || rate <= 0) {
        throw new Error(
          `[FARE_ENGINE] No statutory terrain rate for '${terrain}'.`
        );
      }
      return Math.max(
        Math.round(minFare),
        multiplyDistanceRateToRupees(distanceKm, rate)
      );
    }

    default:
      return null;
  }
}
