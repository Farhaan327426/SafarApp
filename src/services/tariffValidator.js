// @ts-check
/**
 * SAFAR — Tariff Schedule Validator & Runtime Verification Guard
 * Validates incoming tariff payloads against strict statutory schema, provenance fields,
 * and fail-closed verification rules.
 */

export const CANONICAL_VEHICLES = [
  'e-rickshaw',
  'e-auto',
  'auto',
  'tata-magic',
  'mini-bus',
  'private-bus',
  'shared-cab',
  'taxi-sedan',
  'taxi-suv',
  'force-traveler',
  'vikram-tempo',
  'taxi-maxi-base',
  'taxi-medium',
  'ac-coach'
];

const REQUIRED_TERRAIN_REGIONS = [
  'kashmir-plain',
  'kashmir-hill',
  'jammu-plain',
  'jammu-hill'
];

export const VERIFICATION_STATUSES = [
  'draft',
  'verified',
  'superseded',
  'rejected',
  'needs_review'
];

export const SERVICE_MODELS = [
  'stage_carriage',
  'contract_carriage',
  'feeder_carriage',
  'other'
];

export const CHARGE_BASES = [
  'per_passenger',
  'whole_vehicle',
  'first_km_plus_subsequent',
  'stage_slab'
];

const OFFICIAL_HOST_SUFFIXES = ['.gov.in', '.nic.in', '.jksrtc.co.in'];
const OFFICIAL_EXACT_HOSTS = ['gov.in', 'nic.in', 'jksrtc.co.in'];
const SHA256_HASH_REGEX = /^sha256:[a-f0-9]{64}$/;
const DATE_ONLY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parses a date string into epoch ms.
 * Date-only values (YYYY-MM-DD) are interpreted explicitly in IST (+05:30):
 * start-of-day (00:00:00+05:30) or end-of-day (23:59:59.999+05:30).
 * @param {unknown} dateStr
 * @param {'start' | 'end'} [boundary='start']
 * @returns {number} NaN if invalid
 */
function parseEffectiveDateMs(dateStr, boundary = 'start') {
  if (typeof dateStr !== 'string' || dateStr.trim().length === 0) return NaN;
  const trimmed = dateStr.trim();
  const normalized = DATE_ONLY_REGEX.test(trimmed)
    ? `${trimmed}T${boundary === 'end' ? '23:59:59.999' : '00:00:00'}+05:30`
    : trimmed;
  return new Date(normalized).getTime();
}

/**
 * Validates ISO 8601 date string or YYYY-MM-DD date string.
 * @param {unknown} dateStr
 * @returns {boolean}
 */
function isValidDate(dateStr) {
  return !isNaN(parseEffectiveDateMs(dateStr, 'start'));
}

/**
 * Validates an HTTPS URL restricted to official government/JKRTC hosts.
 * @param {unknown} urlStr
 * @returns {boolean}
 */
function isValidOfficialUrl(urlStr) {
  if (typeof urlStr !== 'string' || urlStr.trim().length === 0) return false;
  try {
    const parsed = new URL(urlStr);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      OFFICIAL_EXACT_HOSTS.includes(host) ||
      OFFICIAL_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
    );
  } catch {
    return false;
  }
}

/**
 * Runtime fail-closed verification check for a single tariff entry.
 * Only records with verificationStatus === 'verified', complete provenance citations,
 * valid effective dates, and matching scope may feed a public fare result.
 *
 * @param {import('../types/transit').TariffEntry | null | undefined} tariff
 * @param {object} [context]
 * @param {Date} [context.asOfDate]
 * @param {string} [context.geography] - e.g. 'Kashmir' | 'Jammu' | 'both'
 * @param {string} [context.serviceModel]
 * @returns {{ isVerified: boolean, reasonCode: string, reason: string }}
 */
export function verifyTariffEntry(tariff, context = {}) {
  if (!tariff || typeof tariff !== 'object') {
    return {
      isVerified: false,
      reasonCode: 'MISSING_TARIFF',
      reason: 'No tariff record is available for this vehicle category.'
    };
  }

  if (tariff.verificationStatus !== 'verified') {
    const statusLabel = tariff.verificationStatus || 'unverified';
    return {
      isVerified: false,
      reasonCode: statusLabel === 'needs_review' ? 'NEEDS_REVIEW' : 'UNVERIFIED_STATUS',
      reason:
        statusLabel === 'needs_review'
          ? 'Tariff is awaiting official Gazette PDF verification (needs_review).'
          : `Tariff status is '${statusLabel}' and cannot be used for public fare results.`
    };
  }

  if (typeof tariff.notificationNumber !== 'string' || !tariff.notificationNumber.trim()) {
    return {
      isVerified: false,
      reasonCode: 'MISSING_NOTIFICATION_NUMBER',
      reason: 'Verified tariff is missing an official notification number.'
    };
  }

  if (!isValidDate(tariff.notificationDate)) {
    return {
      isVerified: false,
      reasonCode: 'MISSING_NOTIFICATION_DATE',
      reason: 'Verified tariff is missing a valid notification date.'
    };
  }

  if (!isValidOfficialUrl(tariff.officialSourceUrl)) {
    return {
      isVerified: false,
      reasonCode: 'MISSING_OFFICIAL_SOURCE_URL',
      reason: 'Verified tariff requires an HTTPS URL on an official government host (*.gov.in, *.nic.in, jksrtc.co.in).'
    };
  }

  if (typeof tariff.scheduleReference !== 'string' || !tariff.scheduleReference.trim()) {
    return {
      isVerified: false,
      reasonCode: 'MISSING_SCHEDULE_REFERENCE',
      reason: 'Verified tariff is missing a Gazette page or schedule reference.'
    };
  }

  if (typeof tariff.verifiedBy !== 'string' || !tariff.verifiedBy.trim()) {
    return {
      isVerified: false,
      reasonCode: 'MISSING_VERIFIED_BY',
      reason: 'Verified tariff is missing verifiedBy reviewer attribution.'
    };
  }

  if (!isValidDate(tariff.verifiedAt)) {
    return {
      isVerified: false,
      reasonCode: 'MISSING_VERIFIED_AT',
      reason: 'Verified tariff is missing a verification timestamp.'
    };
  }

  if (typeof tariff.sourceFileHash !== 'string' || !SHA256_HASH_REGEX.test(tariff.sourceFileHash)) {
    return {
      isVerified: false,
      reasonCode: 'MISSING_SOURCE_FILE_HASH',
      reason: 'Verified tariff requires a valid sha256 sourceFileHash (sha256:64hex).'
    };
  }

  const effectiveFromMs = parseEffectiveDateMs(tariff.effectiveFrom, 'start');
  if (isNaN(effectiveFromMs)) {
    return {
      isVerified: false,
      reasonCode: 'INVALID_EFFECTIVE_FROM',
      reason: 'Verified tariff is missing a valid effectiveFrom date.'
    };
  }

  const now = context.asOfDate instanceof Date ? context.asOfDate : new Date();
  if (now.getTime() < effectiveFromMs) {
    return {
      isVerified: false,
      reasonCode: 'NOT_YET_EFFECTIVE',
      reason: `Tariff is not effective until ${tariff.effectiveFrom}.`
    };
  }

  if (tariff.effectiveTo != null) {
    const effectiveToMs = parseEffectiveDateMs(tariff.effectiveTo, 'end');
    if (isNaN(effectiveToMs)) {
      return {
        isVerified: false,
        reasonCode: 'INVALID_EFFECTIVE_TO',
        reason: 'Verified tariff has an invalid effectiveTo date.'
      };
    }
    if (now.getTime() > effectiveToMs) {
      return {
        isVerified: false,
        reasonCode: 'TARIFF_EXPIRED',
        reason: `Tariff expired on ${tariff.effectiveTo}.`
      };
    }
  }

  if (!Array.isArray(tariff.applicableGeography) || tariff.applicableGeography.length === 0) {
    return {
      isVerified: false,
      reasonCode: 'MISSING_GEOGRAPHY',
      reason: 'Verified tariff is missing applicable geography scope.'
    };
  }

  if (context.geography) {
    const reqGeo = context.geography.toLowerCase();
    const normalizedGeos = tariff.applicableGeography.map((g) => String(g).toLowerCase());
    const supportsAll = normalizedGeos.includes('both') || normalizedGeos.includes('all');
    if (!supportsAll) {
      if (reqGeo === 'both') {
        const hasKashmir = normalizedGeos.includes('kashmir');
        const hasJammu = normalizedGeos.includes('jammu');
        if (!hasKashmir || !hasJammu) {
          return {
            isVerified: false,
            reasonCode: 'OUT_OF_GEOGRAPHY_SCOPE',
            reason: 'Tariff does not cover cross-division Jammu & Kashmir routes.'
          };
        }
      } else if (!normalizedGeos.includes(reqGeo)) {
        return {
          isVerified: false,
          reasonCode: 'OUT_OF_GEOGRAPHY_SCOPE',
          reason: `Tariff scope (${tariff.applicableGeography.join(', ')}) does not cover ${context.geography}.`
        };
      }
    }
  }

  if (context.serviceModel && tariff.serviceModel !== context.serviceModel) {
    return {
      isVerified: false,
      reasonCode: 'SERVICE_MODEL_MISMATCH',
      reason: `Tariff service model (${tariff.serviceModel}) does not match ${context.serviceModel}.`
    };
  }

  return {
    isVerified: true,
    reasonCode: 'VERIFIED',
    reason: 'Tariff record is source-verified and currently effective.'
  };
}

/**
 * Counts how many canonical vehicles have verified tariff entries in a schedule.
 * @param {Record<string, any> | null | undefined} tariffs
 * @returns {number}
 */
export function countVerifiedTariffs(tariffs) {
  if (!tariffs || typeof tariffs !== 'object') return 0;
  return CANONICAL_VEHICLES.filter((id) => verifyTariffEntry(tariffs[id]).isVerified).length;
}

/**
 * Validates a complete Tariff Schedule payload.
 *
 * @param {unknown} payload
 * @returns {{ isValid: boolean, errors: string[] }}
 */
export function validateTariffSchedule(payload) {
  const errors = [];

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { isValid: false, errors: ['Payload must be a non-null object'] };
  }

  const p = /** @type {Record<string, any>} */ (payload);

  if (typeof p.schemaVersion !== 'string' || !/^\d+\.\d+\.\d+$/.test(p.schemaVersion)) {
    errors.push('schemaVersion must be a semver string (e.g. 1.0.0)');
  }

  if (typeof p.activeScheduleId !== 'string' || p.activeScheduleId.trim().length === 0) {
    errors.push('activeScheduleId must be a non-empty string');
  }

  if (typeof p.publishedDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.publishedDate)) {
    errors.push('publishedDate must be a date string in YYYY-MM-DD format');
  }

  if (!isValidDate(p.publishedAt)) {
    errors.push('publishedAt must be a valid ISO 8601 date string');
  }

  if (!isValidDate(p.effectiveFrom)) {
    errors.push('effectiveFrom must be a valid ISO 8601 date string');
  }

  if (p.validUntil !== null && !isValidDate(p.validUntil)) {
    errors.push('validUntil must be an ISO 8601 date string or null');
  }

  if (typeof p.amendmentSequence !== 'number' || p.amendmentSequence < 0 || !Number.isInteger(p.amendmentSequence)) {
    errors.push('amendmentSequence must be a non-negative integer');
  }

  if (typeof p.checksum !== 'string' || !/^sha256:[a-f0-9]{64}$/.test(p.checksum)) {
    errors.push('checksum must be a valid sha256 hash string (sha256:64hex)');
  }

  // Provenance metadata strict validation
  if (!p.provenanceMetadata || typeof p.provenanceMetadata !== 'object') {
    errors.push('provenanceMetadata must be an object');
  } else {
    const metaFields = [
      'sourceReference',
      'baselineSource',
      'evStatutoryClause',
      'nonEvRevisionBasis',
      'issuingAuthority'
    ];
    for (const f of metaFields) {
      if (typeof p.provenanceMetadata[f] !== 'string' || p.provenanceMetadata[f].trim().length === 0) {
        errors.push(`provenanceMetadata.${f} must be a non-empty string`);
      }
    }
  }

  if (!p.tariffs || typeof p.tariffs !== 'object' || Array.isArray(p.tariffs)) {
    errors.push('tariffs must be an object');
    return { isValid: false, errors };
  }

  // Validate every canonical vehicle key
  for (const vId of CANONICAL_VEHICLES) {
    const tariff = p.tariffs[vId];
    if (!tariff || typeof tariff !== 'object') {
      errors.push(`tariffs missing entry for vehicle: ${vId}`);
      continue;
    }

    if (tariff.currency !== 'INR') {
      errors.push(`tariffs.${vId}.currency must be "INR"`);
    }

    if (!VERIFICATION_STATUSES.includes(tariff.verificationStatus)) {
      errors.push(`tariffs.${vId}.verificationStatus must be one of ${VERIFICATION_STATUSES.join(', ')}`);
    }

    if (!SERVICE_MODELS.includes(tariff.serviceModel)) {
      errors.push(`tariffs.${vId}.serviceModel must be one of ${SERVICE_MODELS.join(', ')}`);
    }

    if (!CHARGE_BASES.includes(tariff.chargeBasis)) {
      errors.push(`tariffs.${vId}.chargeBasis must be one of ${CHARGE_BASES.join(', ')}`);
    }

    if (typeof tariff.applicableCategoryLabel !== 'string' || tariff.applicableCategoryLabel.trim().length === 0) {
      errors.push(`tariffs.${vId}.applicableCategoryLabel must be a non-empty string`);
    }

    if (!Array.isArray(tariff.applicableGeography) || tariff.applicableGeography.length === 0) {
      errors.push(`tariffs.${vId}.applicableGeography must be a non-empty array`);
    }

    // If marked verified, enforce full statutory source chain and timestamps
    if (tariff.verificationStatus === 'verified') {
      const vCheck = verifyTariffEntry(tariff, { asOfDate: new Date(tariff.effectiveFrom || Date.now()) });
      if (!vCheck.isVerified) {
        errors.push(`tariffs.${vId} marked verified but failed verification check: ${vCheck.reason}`);
      }
    }

    // Derivation validation
    if (!tariff.derivation || typeof tariff.derivation !== 'object') {
      errors.push(`tariffs.${vId} missing derivation object`);
    } else {
      if (typeof tariff.derivation.legalBasis !== 'string') {
        errors.push(`tariffs.${vId}.derivation.legalBasis must be a string`);
      }
      if (typeof tariff.derivation.adjustment !== 'string') {
        errors.push(`tariffs.${vId}.derivation.adjustment must be a string`);
      }
      if (typeof tariff.derivation.absoluteRateSource !== 'string') {
        errors.push(`tariffs.${vId}.derivation.absoluteRateSource must be a string`);
      }
    }

    // Discriminated calculation model check
    switch (tariff.calculationType) {
      case 'PENDING':
        if (tariff.verificationStatus === 'verified') {
          errors.push(`tariffs.${vId} cannot be verified without a rate model`);
        }
        break;

      case 'PER_KM':
        if (typeof tariff.perKm !== 'number' || tariff.perKm <= 0) {
          errors.push(`tariffs.${vId} (PER_KM) requires positive perKm`);
        }
        break;

      case 'FIRST_KM_PLUS_SUBSEQUENT':
        if (typeof tariff.firstKm !== 'number' || tariff.firstKm <= 0) {
          errors.push(`tariffs.${vId} (FIRST_KM_PLUS_SUBSEQUENT) requires positive firstKm`);
        }
        if (typeof tariff.subsequentKm !== 'number' || tariff.subsequentKm <= 0) {
          errors.push(`tariffs.${vId} (FIRST_KM_PLUS_SUBSEQUENT) requires positive subsequentKm`);
        }
        break;

      case 'BASE_PLUS_PER_KM':
        if (typeof tariff.baseFare !== 'number' || tariff.baseFare <= 0) {
          errors.push(`tariffs.${vId} (BASE_PLUS_PER_KM) requires positive baseFare`);
        }
        if (typeof tariff.perKm !== 'number' || tariff.perKm <= 0) {
          errors.push(`tariffs.${vId} (BASE_PLUS_PER_KM) requires positive perKm`);
        }
        break;

      case 'MIN_PLUS_PER_KM':
        if (typeof tariff.minFare !== 'number' || tariff.minFare <= 0) {
          errors.push(`tariffs.${vId} (MIN_PLUS_PER_KM) requires positive minFare`);
        }
        if (typeof tariff.perKm !== 'number' || tariff.perKm <= 0) {
          errors.push(`tariffs.${vId} (MIN_PLUS_PER_KM) requires positive perKm`);
        }
        break;

      case 'TERRAIN_RATE':
        if (typeof tariff.minFare !== 'number' || tariff.minFare <= 0) {
          errors.push(`tariffs.${vId} (TERRAIN_RATE) requires positive minFare`);
        }
        if (!tariff.ratesByTerrain || typeof tariff.ratesByTerrain !== 'object') {
          errors.push(`tariffs.${vId} (TERRAIN_RATE) requires ratesByTerrain object`);
        } else {
          for (const reg of REQUIRED_TERRAIN_REGIONS) {
            if (typeof tariff.ratesByTerrain[reg] !== 'number' || tariff.ratesByTerrain[reg] <= 0) {
              errors.push(`tariffs.${vId} (TERRAIN_RATE) requires positive ratesByTerrain.${reg}`);
            }
          }
        }
        break;

      default:
        errors.push(`tariffs.${vId} has unknown calculationType: ${tariff.calculationType}`);
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
