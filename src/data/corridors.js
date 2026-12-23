// @ts-check
import corridorsData from '../../public/data/corridors.json' with { type: 'json' };

export const corridors = corridorsData;
export const JK_CORRIDORS = corridorsData;

/**
 * Filters reference corridors by id, name, or stage stop name.
 * @param {string} [query]
 */
export function searchCorridors(query) {
  if (!query || !query.trim()) return corridors;
  const q = query.toLowerCase().trim();
  return corridors.filter(
    (c) =>
      c.id.toLowerCase().includes(q) ||
      c.name.toLowerCase().includes(q) ||
      c.stages.some((s) => s.stopName.toLowerCase().includes(q))
  );
}

/**
 * Computes bidirectional road-distance delta (in km) between two stages on a corridor.
 * If toStopId is omitted, returns the cumulative kmFromSource for fromStopId.
 *
 * @param {string} corridorId
 * @param {string} fromStopId
 * @param {string} [toStopId]
 * @returns {number | null}
 */
export function getStageDistance(corridorId, fromStopId, toStopId) {
  const corridor = corridors.find((c) => c.id === corridorId);
  if (!corridor) return null;
  const fromStage = corridor.stages.find((s) => s.stopId === fromStopId);
  if (!fromStage) return null;
  if (!toStopId) {
    return typeof fromStage.kmFromSource === 'number' ? fromStage.kmFromSource : null;
  }
  const toStage = corridor.stages.find((s) => s.stopId === toStopId);
  if (!toStage) return null;
  return Number(Math.abs(toStage.kmFromSource - fromStage.kmFromSource).toFixed(2));
}

/**
 * Fail-closed stage fare lookup. Returns null unless both the corridor and
 * the referenced stage(s) explicitly carry a verified statutoryFare number.
 *
 * @param {string} corridorId
 * @param {string} fromStopId
 * @param {string} [toStopId]
 * @returns {number | null}
 */
export function getStageFare(corridorId, fromStopId, toStopId) {
  const corridor = corridors.find((c) => c.id === corridorId);
  if (!corridor || corridor.verified !== true) return null;
  const fromStage = /** @type {any} */ (corridor.stages.find((s) => s.stopId === fromStopId));
  if (!fromStage || typeof fromStage.statutoryFare !== 'number') return null;
  if (!toStopId) return fromStage.statutoryFare;
  const toStage = /** @type {any} */ (corridor.stages.find((s) => s.stopId === toStopId));
  if (!toStage || typeof toStage.statutoryFare !== 'number') return null;
  return Math.abs(toStage.statutoryFare - fromStage.statutoryFare);
}
