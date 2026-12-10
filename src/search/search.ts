import type { FacetCounts, SearchFilters, SearchQuery, SearchResult, SearchablePet } from './types';

type FacetName = keyof SearchFilters;

const FACET_FIELDS = {
  species: 'species',
  lifeStages: 'lifeStage',
  zones: 'zoneId',
} as const satisfies Record<FacetName, keyof SearchablePet>;

const FACET_NAMES = Object.keys(FACET_FIELDS) as FacetName[];

/** An empty query: no filters, newest first. */
export function emptyQuery(): SearchQuery {
  return { filters: {}, sort: 'newest' };
}

/** True when at least one filter has a value. */
export function hasActiveFilters(filters: SearchFilters): boolean {
  return FACET_NAMES.some((name) => (filters[name]?.length ?? 0) > 0);
}

function matchesFacet(pet: SearchablePet, filters: SearchFilters, name: FacetName): boolean {
  const accepted: readonly string[] | undefined = filters[name];
  if (!accepted || accepted.length === 0) return true;
  return accepted.includes(pet[FACET_FIELDS[name]]);
}

function matchesAll(pet: SearchablePet, filters: SearchFilters, skip?: FacetName): boolean {
  return FACET_NAMES.every((name) => name === skip || matchesFacet(pet, filters, name));
}

/** Newest first; ties broken by id so the order is stable across runs. */
function compareNewestFirst(a: SearchablePet, b: SearchablePet): number {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? 1 : -1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * Counts per facet value. Each facet ignores its own filter (but applies the others), so the
 * user can see how many pets each option would add or give, as a real search engine does.
 */
function countFacet(pets: readonly SearchablePet[], filters: SearchFilters, name: FacetName): FacetCounts {
  const counts: FacetCounts = {};
  for (const pet of pets) {
    if (!matchesAll(pet, filters, name)) continue;
    const value = pet[FACET_FIELDS[name]];
    counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

/**
 * Pure search over a list of candidates. The caller must already have removed unavailable and
 * own pets (RN-005, D-28): the engine does not know those rules (02 §8).
 */
export function search<T extends SearchablePet>(candidates: readonly T[], query: SearchQuery): SearchResult<T> {
  const hits = candidates.filter((pet) => matchesAll(pet, query.filters)).sort(compareNewestFirst);
  return {
    total: hits.length,
    hits,
    aggregations: {
      species: countFacet(candidates, query.filters, 'species'),
      lifeStages: countFacet(candidates, query.filters, 'lifeStages'),
      zones: countFacet(candidates, query.filters, 'zones'),
    },
  };
}
