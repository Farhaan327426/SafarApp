// @ts-check
/**
 * SAFAR — Fare Reference Slip Payload Builder
 * Generates a deterministic, privacy-minimized offline journey reference record.
 * Explicitly marked as NOT a government-issued ticket.
 */

export const SLIP_TITLE = 'SAFAR Fare Reference Slip — Not a Government-Issued Ticket';
export const SLIP_DISCLAIMER =
  'Personal offline journey reference record only. Not a government-issued ticket, receipt, or proof of payment or conductor validation.';

/**
 * Builds a deterministic, privacy-minimized JSON payload for the offline reference slip.
 * Contains no personal information and carries explicit non-ticket metadata.
 *
 * @param {object} params
 * @param {string} [params.origin]
 * @param {string} [params.destination]
 * @param {string} [params.vehicle]
 * @param {number} [params.passengers=1]
 * @param {number | null} [params.baseFare=null]
 * @param {number | null} [params.totalFare=null]
 * @param {string} [params.chargeBasis='per_passenger']
 * @param {number} [params.timestamp]
 * @param {string} [params.tariffSource='UNVERIFIED']
 * @returns {string}
 */
export function buildReferenceSlipPayload({
  origin,
  destination,
  vehicle,
  passengers = 1,
  baseFare = null,
  totalFare = null,
  chargeBasis = 'per_passenger',
  timestamp = Date.now(),
  tariffSource = 'UNVERIFIED'
}) {
  const isWholeVehicle = chargeBasis === 'whole_vehicle';
  const normalizedPax = isWholeVehicle ? 1 : Math.max(1, Number(passengers) || 1);
  const verifiedAmount = typeof baseFare === 'number' && baseFare > 0 ? baseFare : null;
  const computedTotal = isWholeVehicle
    ? typeof totalFare === 'number' && totalFare > 0
      ? totalFare
      : verifiedAmount
    : typeof totalFare === 'number' && totalFare > 0
    ? totalFare
    : verifiedAmount !== null
    ? verifiedAmount * normalizedPax
    : null;

  const payload = {
    v: 2,
    type: 'SAFAR_FARE_REFERENCE_SLIP',
    notATicket: true,
    disclaimer: SLIP_TITLE,
    o: origin || 'Not specified',
    d: destination || 'Not specified',
    veh: vehicle || 'Not specified',
    pax: normalizedPax,
    fare: computedTotal,
    seat: isWholeVehicle ? null : verifiedAmount,
    ts: timestamp,
    src: tariffSource || 'UNVERIFIED'
  };

  return JSON.stringify(payload, [
    'v',
    'type',
    'notATicket',
    'disclaimer',
    'o',
    'd',
    'veh',
    'pax',
    'fare',
    'seat',
    'ts',
    'src'
  ]);
}
