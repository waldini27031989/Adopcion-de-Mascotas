import { normalizeText } from '../../domain/text';
import type { Zone } from '../../domain/types';
import zonesJson from '../seed/zones.json';

const zones: readonly Zone[] = Object.freeze(zonesJson.map((zone) => Object.freeze({ ...zone })));
const zoneById = new Map(zones.map((zone) => [zone.id, zone]));
// Precomputed once: the catalog is read-only.
const searchKeys = zones.map((zone) => ({ zone, key: normalizeText(`${zone.name} ${zone.municipality}`) }));

/** All zones, sorted by id. Read-only. */
export function getZones(): readonly Zone[] {
  return zones;
}

export function getZoneById(id: string): Zone | undefined {
  return zoneById.get(id);
}

/** True when the id exists in the catalog (INV-04, RN-014). */
export function zoneExists(id: string): boolean {
  return zoneById.has(id);
}

/**
 * Searches zones by name or municipality, ignoring accents and case. Every word of the query must
 * match. Names starting with the query come first, then alphabetical. Empty query returns all zones.
 */
export function searchZones(query: string): readonly Zone[] {
  const words = normalizeText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return zones;
  const first = words[0] ?? '';
  return searchKeys
    .filter(({ key }) => words.every((word) => key.includes(word)))
    .sort((a, b) => {
      const aStarts = a.key.startsWith(first) ? 0 : 1;
      const bStarts = b.key.startsWith(first) ? 0 : 1;
      return aStarts - bStarts || a.zone.name.localeCompare(b.zone.name, 'es');
    })
    .map(({ zone }) => zone);
}
