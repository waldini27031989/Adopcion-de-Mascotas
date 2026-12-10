import type { LifeStage, Species } from '../domain/types';

/** Minimal pet shape the engine needs; `PublicPet` satisfies it (02 §8). */
export interface SearchablePet {
  id: string;
  species: Species;
  lifeStage: LifeStage;
  zoneId: string;
  createdAt: string;
}

/**
 * Filters of a query. Each filter accepts several values combined with "or";
 * filters among themselves are combined with "and". An absent or empty filter matches everything.
 */
export interface SearchFilters {
  species?: readonly Species[];
  lifeStages?: readonly LifeStage[];
  zones?: readonly string[];
}

export type SearchSort = 'newest';

export interface SearchQuery {
  filters: SearchFilters;
  sort: SearchSort;
  /** Reserved for COULD-01 (text search); it has no effect today. */
  text?: string;
}

export type FacetCounts = Record<string, number>;

export interface SearchAggregations {
  species: FacetCounts;
  lifeStages: FacetCounts;
  zones: FacetCounts;
}

export interface SearchResult<T extends SearchablePet> {
  total: number;
  hits: T[];
  aggregations: SearchAggregations;
}
