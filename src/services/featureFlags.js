// @ts-check
/**
 * SAFAR — Central Feature Flags Configuration
 * Controls first-release visibility of secondary/deferred capabilities.
 */

export const FEATURE_FLAGS = Object.freeze({
  eveningRadarPoolMatching: false,
  publicOccupancyReporting: false,
  violationFlagging: false,
  legalAiAssistant: false,
  liveGpsTracking: false,
  stageExplorer: false,
  adminReconciliation: false,
  sampleRecentEstimates: true
});

/**
 * Checks whether a named feature flag is enabled.
 * @param {keyof typeof FEATURE_FLAGS} flagName
 * @returns {boolean}
 */
export function isFeatureEnabled(flagName) {
  return Boolean(FEATURE_FLAGS[flagName]);
}
