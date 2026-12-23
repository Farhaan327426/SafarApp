// @ts-check
/**
 * SAFAR — Non-Accusatory Fare Comparison & Grievance Draft Helper
 * Never declares a driver guilty, never accuses of extortion or a legal violation,
 * and ensures external message sharing is explicitly a user-reviewed draft.
 */

export const SAFE_COMPARISON_DISCLAIMER =
  'This comparison is not a legal finding. The route, vehicle class, and applicable local order may affect the fare.';

export const DRAFT_HANDOFF_NOTICE =
  'This opens a message draft; SAFAR has not submitted or registered a complaint.';

/**
 * Evaluates a passenger fare comparison against a deterministic benchmark.
 *
 * @param {object} params
 * @param {string} [params.vehicleId]
 * @param {string} [params.vehicleLabel]
 * @param {string} [params.serviceModel]
 * @param {string} [params.chargeBasis]
 * @param {string} [params.from]
 * @param {string} [params.to]
 * @param {boolean} [params.routeStageVerified]
 * @param {string} [params.travelDate]
 * @param {number | null} [params.verifiedBenchmarkFare]
 * @param {Record<string, any> | null} [params.tariffProvenance]
 * @param {number | string | null} [params.amountDemanded]
 * @param {string} [params.demandedCoversBasis] - 'per_passenger' | 'whole_vehicle' | 'unknown'
 * @param {string} [params.localOrderNote]
 * @returns {{
 *   state: import('../types/transit').DisputeResultState,
 *   headline: string,
 *   explanation: string,
 *   differenceAmount: number | null,
 *   disclaimer: string,
 *   limitations: string[],
 *   provenance: Record<string, any> | null
 * }}
 */
export function evaluateFareComparison({
  vehicleId = '',
  vehicleLabel = '',
  serviceModel = '',
  chargeBasis = '',
  from = '',
  to = '',
  routeStageVerified = false,
  travelDate = '',
  verifiedBenchmarkFare = null,
  tariffProvenance = null,
  amountDemanded = null,
  demandedCoversBasis = 'per_passenger',
  localOrderNote = ''
}) {
  const limitations = [
    routeStageVerified
      ? 'Matched against a reference corridor distance.'
      : 'Route distance or boarding/alighting stage schedule is not independently verified from an official stage table.',
    localOrderNote
      ? `Local order context noted: ${localOrderNote}`
      : 'Additional waiting charges, luggage charges, night/seasonal local orders, or permit variations may apply.'
  ];

  // 1. No verified tariff available -> no_verified_tariff
  if (
    verifiedBenchmarkFare === null ||
    typeof verifiedBenchmarkFare !== 'number' ||
    !Number.isFinite(verifiedBenchmarkFare) ||
    verifiedBenchmarkFare <= 0 ||
    !tariffProvenance
  ) {
    return {
      state: 'no_verified_tariff',
      headline: 'No verified tariff benchmark available',
      explanation:
        'SAFAR does not currently have a source-verified Gazette tariff for this vehicle category or scope. A comparison cannot be generated yet.',
      differenceAmount: null,
      disclaimer: SAFE_COMPARISON_DISCLAIMER,
      limitations,
      provenance: tariffProvenance || null
    };
  }

  // 2. Check applicability & required context -> insufficient_information
  const missingContext = [];
  if (!vehicleId || !vehicleLabel) missingContext.push('vehicle category');
  if (!from?.trim() || !to?.trim()) missingContext.push('origin and destination');
  if (!serviceModel) missingContext.push('service model');
  if (!chargeBasis) missingContext.push('charge basis (per passenger vs whole vehicle)');
  if (!travelDate?.trim()) missingContext.push('date of travel');

  const demanded = amountDemanded === null || amountDemanded === '' ? NaN : Number(amountDemanded);
  if (!Number.isFinite(demanded) || demanded <= 0) {
    missingContext.push('amount demanded');
  }

  const normalizedBenchmarkBasis =
    chargeBasis === 'whole_vehicle' ? 'whole_vehicle' : 'per_passenger';
  if (demandedCoversBasis === 'unknown') {
    missingContext.push('whether the demanded amount is per passenger or for the whole vehicle');
  } else if (
    demandedCoversBasis &&
    demandedCoversBasis !== normalizedBenchmarkBasis
  ) {
    return {
      state: 'insufficient_information',
      headline: 'Insufficient information for direct comparison',
      explanation: `The cited benchmark is priced on a ${normalizedBenchmarkBasis.replace('_', ' ')} basis, while the entered amount is marked as ${demandedCoversBasis.replace('_', ' ')}. Align the pricing basis before comparing.`,
      differenceAmount: null,
      disclaimer: SAFE_COMPARISON_DISCLAIMER,
      limitations,
      provenance: tariffProvenance
    };
  }

  if (missingContext.length > 0) {
    return {
      state: 'insufficient_information',
      headline: 'Insufficient information to compare fare',
      explanation: `Provide ${missingContext.join(', ')} to compare against the cited benchmark.`,
      differenceAmount: null,
      disclaimer: SAFE_COMPARISON_DISCLAIMER,
      limitations,
      provenance: tariffProvenance
    };
  }

  const diff = Math.round(demanded - verifiedBenchmarkFare);

  if (diff !== 0) {
    return {
      state: 'possible_difference',
      headline:
        diff > 0
          ? `Entered amount is ₹${diff} above the cited benchmark (₹${verifiedBenchmarkFare})`
          : `Entered amount is ₹${Math.abs(diff)} below the cited benchmark (₹${verifiedBenchmarkFare})`,
      explanation:
        'The entered amount differs from the comparable benchmark for the inputs provided. Please verify the exact vehicle permit class, boarding/alighting stage, luggage or waiting terms, and any applicable local order.',
      differenceAmount: diff,
      disclaimer: SAFE_COMPARISON_DISCLAIMER,
      limitations,
      provenance: tariffProvenance
    };
  }

  return {
    state: 'benchmark_available',
    headline: `Entered amount matches the cited benchmark (₹${verifiedBenchmarkFare})`,
    explanation:
      'The entered amount aligns with the cited benchmark for the selected category and inputs. Keep in mind that local stage tables or special orders may still apply.',
    differenceAmount: 0,
    disclaimer: SAFE_COMPARISON_DISCLAIMER,
    limitations,
    provenance: tariffProvenance
  };
}

/**
 * Builds a privacy-minimized, user-reviewed external message draft for grievance/enquiry handoff.
 * Never claims a complaint has been submitted or registered.
 *
 * @param {object} params
 * @param {string} params.recipientOrganisation
 * @param {string} params.recipientPurpose
 * @param {string} [params.from]
 * @param {string} [params.to]
 * @param {string} [params.vehicleLabel]
 * @param {string} [params.travelDate]
 * @param {number | string | null} [params.amountDemanded]
 * @param {number | null} [params.benchmarkFare]
 * @param {string} [params.vehiclePlate]
 * @param {string} [params.passengerName]
 * @param {string} [params.passengerPhone]
 * @param {boolean} [params.includeVehiclePlate]
 * @param {boolean} [params.includePersonalDetails]
 */
export function buildExternalGrievanceDraft({
  recipientOrganisation,
  recipientPurpose,
  from = '',
  to = '',
  vehicleLabel = '',
  travelDate = '',
  amountDemanded = null,
  benchmarkFare = null,
  vehiclePlate = '',
  passengerName = '',
  passengerPhone = '',
  includeVehiclePlate = false,
  includePersonalDetails = false
}) {
  const lines = [
    `To: ${recipientOrganisation}`,
    `Route: ${from || 'Not specified'} to ${to || 'Not specified'}`,
    `Vehicle category: ${vehicleLabel || 'Not specified'}`,
    `Date of travel: ${travelDate || 'Not specified'}`,
    `Amount requested: ${amountDemanded ? `₹${amountDemanded}` : 'Not specified'}`,
    `Reference benchmark shown in SAFAR: ${benchmarkFare ? `₹${benchmarkFare}` : 'No verified benchmark available'}`
  ];

  if (includeVehiclePlate && vehiclePlate?.trim()) {
    lines.push(`Vehicle registration (optional): ${vehiclePlate.trim()}`);
  }
  if (includePersonalDetails) {
    if (passengerName?.trim()) lines.push(`Name (optional): ${passengerName.trim()}`);
    if (passengerPhone?.trim()) lines.push(`Contact (optional): ${passengerPhone.trim()}`);
  }

  return {
    recipientOrganisation,
    recipientPurpose,
    notice: DRAFT_HANDOFF_NOTICE,
    messageText: lines.join('\n')
  };
}
