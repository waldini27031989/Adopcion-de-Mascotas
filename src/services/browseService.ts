import type { Pet, Zone } from '../domain/types';
import { toPublicPet, type PublicPet } from '../domain/views';
import { search, type SearchQuery, type SearchResult } from '../search';
import type { StoredFilters } from '../session/sessionStore';

/** Pets the user may browse: available and not their own (RN-005, D-28). */
export function candidatesFor(pets: readonly Pet[], userId: string): PublicPet[] {
  return pets.filter((pet) => pet.available && pet.ownerId !== userId).map(toPublicPet);
}

/** Turns the tab's filters (one value each) into an engine query, newest first (RF-012). */
export function toQuery(filters: StoredFilters): SearchQuery {
  return {
    sort: 'newest',
    filters: {
      species: filters.species ? [filters.species] : undefined,
      lifeStages: filters.lifeStage ? [filters.lifeStage] : undefined,
      zones: filters.zoneId ? [filters.zoneId] : undefined,
    },
  };
}

/**
 * Read-only: builds the candidates for the user and runs the search engine over them.
 * The three views share this result (02 §8).
 */
export function browse(pets: readonly Pet[], userId: string, filters: StoredFilters): SearchResult<PublicPet> {
  return search(candidatesFor(pets, userId), toQuery(filters));
}

/** What the exploration leaves out of the search result for this user (D-31, RN-017). */
export interface ExplorationExclusions {
  /** Pets passed in this tab. */
  passed: ReadonlySet<string>;
  /** Pets the user marked as favorites. */
  favorites: ReadonlySet<string>;
  /** Pets the user already asked to adopt, in any state. */
  requested: ReadonlySet<string>;
}

/**
 * The exploration queue: the filtered search result minus passed, favorite and already requested pets
 * (D-31). Pure, so the order of the search (newest first) is kept.
 */
export function explorationQueue(hits: readonly PublicPet[], exclude: ExplorationExclusions): PublicPet[] {
  return hits.filter((pet) => !exclude.passed.has(pet.id) && !exclude.favorites.has(pet.id) && !exclude.requested.has(pet.id));
}

/** The pets of one zone, placed at the zone's representative point (RN-014, AD-15). */
export interface ZoneGroup {
  zone: Zone;
  pets: PublicPet[];
}

/**
 * One group per zone, so the map shows a single marker per zone with the number of pets (AD-15).
 * Biggest groups first, then by zone name. Pets whose zone is not in the catalog cannot be placed
 * and are left out. The pets keep the order they came in (newest first from the search).
 */
export function groupByZone(pets: readonly PublicPet[], getZone: (zoneId: string) => Zone | undefined): ZoneGroup[] {
  const groups = new Map<string, ZoneGroup>();
  for (const pet of pets) {
    const zone = getZone(pet.zoneId);
    if (!zone) continue;
    const group = groups.get(zone.id) ?? { zone, pets: [] };
    group.pets.push(pet);
    groups.set(zone.id, group);
  }
  return [...groups.values()].sort((a, b) => b.pets.length - a.pets.length || a.zone.name.localeCompare(b.zone.name, 'es'));
}
