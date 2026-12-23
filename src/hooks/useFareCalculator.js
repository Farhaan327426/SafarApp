// @ts-check
/**
 * SAFAR — Statutory Fare Calculator Hook
 * Integrates verified statutory fareEngine with route viability and commuter price modes.
 * Enforces fail-closed contract: unverified, missing, expired, or non-viable selections
 * strictly return displayFare: null with explicit typed FareState.
 */

import { useEffect, useMemo, useState } from 'react';
import { getVehicleRouteViability, resolveRouteProfile } from '../data/transitZones.js';
import { calculateStatutoryFare } from '../services/fareEngine.js';
import { verifyTariffEntry } from '../services/tariffValidator.js';

/**
 * Formats charge basis into plain passenger-facing text.
 * @param {string | undefined} chargeBasis
 * @param {string} priceMode
 * @returns {string}
 */
function resolveBasisLabel(chargeBasis, priceMode) {
  if (chargeBasis === 'whole_vehicle') {
    return 'Whole-vehicle hire';
  }
  if (chargeBasis === 'first_km_plus_subsequent') {
    return 'First km + subsequent km';
  }
  if (chargeBasis === 'stage_slab') {
    return priceMode === 'full-cab' ? 'Entire vehicle (derived)' : 'Per passenger (stage slab)';
  }
  return priceMode === 'full-cab' ? 'Entire vehicle (derived)' : 'Per passenger';
}

/**
 * Resolves route division geography for scope verification.
 * @param {string} from
 * @param {string} to
 * @param {string | null | undefined} terrainRegion
 * @returns {string | undefined}
 */
function resolveRouteGeography(from, to, terrainRegion) {
  if (from?.trim() && to?.trim()) {
    try {
      const profile = resolveRouteProfile(from, to);
      if (profile?.region === 'jammu') return 'Jammu';
      if (profile?.region === 'kashmir') return 'Kashmir';
      if (profile?.region === 'both') return 'both';
    } catch {
      // Fallback to terrain prefix below
    }
  }
  if (terrainRegion?.startsWith('jammu')) return 'Jammu';
  if (terrainRegion?.startsWith('kashmir')) return 'Kashmir';
  return undefined;
}

/**
 * Pure fail-closed fare computation engine.
 * @param {Object} params
 * @param {any} [params.vehicle]
 * @param {number|string} [params.distance]
 * @param {string | null} [params.terrainRegion]
 * @param {string} [params.from]
 * @param {string} [params.to]
 * @param {any[] | null} [params.eligibleVehicles]
 * @param {boolean} [params.enabled]
 * @param {import('../types/transit').TariffEntry | null} [params.tariffEntry]
 * @param {string} [params.priceMode]
 * @param {boolean} [params.routeVerified]
 * @param {Date} [params.asOfDate]
 * @returns {{ fareParts: Record<string, any>, displayFare: number | null, fareState: import('../types/transit').FareState, priceMode: string }}
 */
export function calculateFareQuote({
  vehicle,
  distance,
  terrainRegion = null,
  from = '',
  to = '',
  eligibleVehicles = null,
  enabled = true,
  tariffEntry = null,
  priceMode = 'per-seat',
  routeVerified = false,
  asOfDate = new Date()
}) {
  const emptyParts = {
    isViable: false,
    isZeroEligible: false,
    isVerifiedTariff: false,
    verificationStatus: tariffEntry?.verificationStatus ?? 'missing',
    verificationReason: 'Tariff verification required',
    routeVerified,
    base: 0,
    distanceCost: 0,
    localAdjustment: 0,
    totalSingle: 0,
    fullCabCost: 0,
    perKmRate: 0,
    chargeBasisLabel: 'Unverified',
    provenance: null
  };

  if (!enabled) {
    return {
      fareState: 'TARIFF_UNAVAILABLE',
      fareParts: {
        ...emptyParts,
        viability: { isViable: false, reason: 'Calculation disabled', maxKm: 0 },
        formulaDesc: 'Fare calculation disabled'
      },
      displayFare: null,
      priceMode
    };
  }

  const km = Number(distance);
  const hasRoute = Boolean(from?.trim() && to?.trim());

  if (!hasRoute) {
    return {
      fareState: 'SELECT_ROUTE',
      fareParts: {
        ...emptyParts,
        viability: { isViable: false, reason: 'Select origin and destination', maxKm: 0 },
        formulaDesc: 'Select an origin and destination to check applicable fare'
      },
      displayFare: null,
      priceMode
    };
  }

  // If zero vehicles are eligible for a selected corridor
  if (!vehicle || (Array.isArray(eligibleVehicles) && eligibleVehicles.length === 0)) {
    return {
      fareState: 'RESTRICTED',
      fareParts: {
        ...emptyParts,
        isZeroEligible: true,
        viability: {
          isViable: false,
          reason: 'No registered vehicle category operates this route.',
          maxKm: 0
        },
        formulaDesc: 'No registered vehicle category operates this route.'
      },
      displayFare: null,
      priceMode
    };
  }

  const viability = getVehicleRouteViability(vehicle.key || vehicle.id, km, from, to);

  if (!Number.isFinite(km) || km <= 0) {
    return {
      fareState: 'ROUTE_UNRESOLVED',
      fareParts: {
        ...emptyParts,
        isViable: viability.isViable,
        viability,
        formulaDesc: 'Enter a valid positive route distance in kilometres'
      },
      displayFare: null,
      priceMode
    };
  }

  if (!viability.isViable) {
    return {
      fareState: 'RESTRICTED',
      fareParts: {
        ...emptyParts,
        viability,
        formulaDesc: `No Fare Available — Route not serviced by ${vehicle.name || vehicle.label || 'this vehicle'}`
      },
      displayFare: null,
      priceMode
    };
  }

  // Fail-closed runtime verification check: NEVER fall back to hardcoded rates
  const geography = resolveRouteGeography(from, to, terrainRegion);
  const verification = verifyTariffEntry(tariffEntry, { asOfDate, geography });

  if (!verification.isVerified || !tariffEntry) {
    return {
      fareState: verification.reasonCode === 'NEEDS_REVIEW' ? 'NEEDS_REVIEW' : 'TARIFF_UNAVAILABLE',
      fareParts: {
        ...emptyParts,
        isViable: true,
        isVerifiedTariff: false,
        verificationStatus: tariffEntry?.verificationStatus ?? 'missing',
        verificationReason: verification.reason,
        viability,
        formulaDesc: 'Tariff not verified for this category — awaiting official Gazette PDF verification'
      },
      displayFare: null,
      priceMode
    };
  }

  let statutoryTotal = null;
  try {
    statutoryTotal = calculateStatutoryFare(tariffEntry, km, terrainRegion);
  } catch (err) {
    return {
      fareState: 'TARIFF_UNAVAILABLE',
      fareParts: {
        ...emptyParts,
        isViable: true,
        viability,
        verificationStatus: tariffEntry.verificationStatus,
        verificationReason: err instanceof Error ? err.message : 'Terrain rate missing',
        formulaDesc: 'We cannot verify this fare yet — terrain tariff scope is incomplete'
      },
      displayFare: null,
      priceMode
    };
  }

  if (statutoryTotal === null || !Number.isFinite(statutoryTotal)) {
    return {
      fareState: 'TARIFF_UNAVAILABLE',
      fareParts: {
        ...emptyParts,
        isViable: true,
        viability,
        verificationStatus: tariffEntry.verificationStatus,
        verificationReason: 'Invalid tariff calculation inputs',
        formulaDesc: 'We cannot verify this fare yet — calculation inputs are incomplete'
      },
      displayFare: null,
      priceMode
    };
  }

  // Derive pricing basis strictly from the verified tariff entry (never vehicle registry flags)
  const isWholeVehicle = tariffEntry.chargeBasis === 'whole_vehicle';
  const fullCabCost = isWholeVehicle
    ? statutoryTotal
    : statutoryTotal * (vehicle.seatsMultiplier || vehicle.capacity || 1);

  const totalSingle = statutoryTotal;
  const displayFare = isWholeVehicle
    ? totalSingle
    : priceMode === 'full-cab'
    ? fullCabCost
    : totalSingle;

  const tAny = /** @type {any} */ (tariffEntry);
  const base = tAny.baseFare || tAny.minFare || tAny.firstKm || 0;
  const perKmRate =
    tAny.perKm ||
    tAny.subsequentKm ||
    (tAny.ratesByTerrain && terrainRegion ? tAny.ratesByTerrain[terrainRegion] || 0 : 0);

  return {
    fareState: 'FARE_AVAILABLE',
    fareParts: {
      isViable: true,
      isZeroEligible: false,
      isVerifiedTariff: true,
      verificationStatus: tariffEntry.verificationStatus,
      verificationReason: verification.reason,
      routeVerified,
      viability,
      base,
      distanceCost: statutoryTotal,
      localAdjustment: 0,
      totalSingle,
      fullCabCost,
      formulaDesc: `${tariffEntry.notificationNumber} (${tariffEntry.calculationType})`,
      perKmRate,
      chargeBasisLabel: resolveBasisLabel(tariffEntry.chargeBasis, priceMode),
      provenance: {
        notificationNumber: tariffEntry.notificationNumber,
        notificationDate: tariffEntry.notificationDate,
        effectiveFrom: tariffEntry.effectiveFrom,
        officialSourceUrl: tariffEntry.officialSourceUrl,
        scheduleReference: tariffEntry.scheduleReference,
        verifiedAt: tariffEntry.verifiedAt,
        chargeBasis: tariffEntry.chargeBasis,
        serviceModel: tariffEntry.serviceModel,
        applicableCategoryLabel: tariffEntry.applicableCategoryLabel
      }
    },
    displayFare,
    priceMode
  };
}

/**
 * Hook for statutory fare computations per J&K Motor Vehicles Gazette schedules.
 *
 * @param {Object} params
 * @param {any} params.vehicle - Active vehicle object
 * @param {number|string} params.distance - Distance in kilometers
 * @param {string | null} [params.terrainRegion=null] - Explicit region string
 * @param {string} [params.from=''] - Origin location
 * @param {string} [params.to=''] - Destination location
 * @param {any[] | null} [params.eligibleVehicles=null] - Array of route-eligible vehicles
 * @param {boolean} [params.enabled=true] - Guard contract: hard-disable fare calculation when false
 * @param {import('../types/transit').TariffEntry | null} [params.tariffEntry=null] - Verified tariff entry
 * @param {boolean} [params.routeVerified=false] - Whether distance/stage came from a curated corridor
 * @param {Date} [params.asOfDate] - Optional fixed evaluation timestamp (defaults to live minute-tick clock)
 * @returns {{ fareParts: Record<string, any>, displayFare: number | null, fareState: import('../types/transit').FareState, priceMode: string, setPriceMode: Function }}
 */
export function useFareCalculator(params) {
  const [priceMode, setPriceMode] = useState('per-seat');
  const [clockTick, setClockTick] = useState(() => Date.now());

  useEffect(() => {
    if (params.asOfDate instanceof Date) return undefined;
    const id = setInterval(() => {
      setClockTick(Date.now());
    }, 60 * 1000);
    return () => clearInterval(id);
  }, [params.asOfDate]);

  const effectiveAsOfMs =
    params.asOfDate instanceof Date ? params.asOfDate.getTime() : clockTick;

  const quote = useMemo(() => {
    return calculateFareQuote({
      ...params,
      priceMode,
      asOfDate: new Date(effectiveAsOfMs)
    });
  }, [
    params.vehicle,
    params.distance,
    params.terrainRegion,
    params.from,
    params.to,
    params.eligibleVehicles,
    params.enabled,
    params.tariffEntry,
    params.routeVerified,
    priceMode,
    effectiveAsOfMs
  ]);

  return {
    fareParts: quote.fareParts,
    displayFare: quote.displayFare,
    fareState: quote.fareState,
    priceMode,
    setPriceMode
  };
}
