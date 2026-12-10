import type { Pet } from '../domain/types';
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
