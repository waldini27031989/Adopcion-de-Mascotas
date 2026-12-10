import { describe, expect, it } from 'vitest';
import type { LifeStage, Species } from '../domain/types';
import { emptyQuery, hasActiveFilters, search } from './search';
import type { SearchablePet } from './types';

function pet(id: string, species: Species, lifeStage: LifeStage, zoneId: string, createdAt: string): SearchablePet {
  return { id, species, lifeStage, zoneId, createdAt };
}

const PETS = [
  pet('a', 'cat', 'young', 'sarco', '2026-01-01T00:00:00Z'),
  pet('b', 'cat', 'adult', 'sarco', '2026-03-01T00:00:00Z'),
  pet('c', 'dog', 'young', 'sarco', '2026-02-01T00:00:00Z'),
  pet('d', 'cat', 'young', 'queru', '2026-04-01T00:00:00Z'),
  pet('e', 'dog', 'senior', 'queru', '2026-05-01T00:00:00Z'),
];

const ids = (list: readonly SearchablePet[]) => list.map((p) => p.id);

describe('search', () => {
  it('returns every candidate, newest first, for an empty query', () => {
    const result = search(PETS, emptyQuery());
    expect(result.total).toBe(5);
    expect(ids(result.hits)).toEqual(['e', 'd', 'b', 'c', 'a']);
  });

  it('combines filters with "and" (species + life stage + zone)', () => {
    const result = search(PETS, {
      sort: 'newest',
      filters: { species: ['cat'], lifeStages: ['young'], zones: ['sarco'] },
    });
    expect(ids(result.hits)).toEqual(['a']);
    expect(result.total).toBe(1);
  });

  it('combines several values of one filter with "or"', () => {
    const result = search(PETS, { sort: 'newest', filters: { lifeStages: ['young', 'senior'] } });
    expect(ids(result.hits)).toEqual(['e', 'd', 'c', 'a']);
  });

  it('treats an empty filter list as no filter', () => {
    expect(search(PETS, { sort: 'newest', filters: { species: [] } }).total).toBe(5);
  });

  it('returns no hits when nothing matches', () => {
    const result = search(PETS, { sort: 'newest', filters: { species: ['dog'], lifeStages: ['adult'] } });
    expect(result).toMatchObject({ total: 0, hits: [] });
  });

  it('breaks ties in creation date by id', () => {
    const tied = [pet('z', 'dog', 'adult', 'x', '2026-01-01T00:00:00Z'), pet('m', 'dog', 'adult', 'x', '2026-01-01T00:00:00Z')];
    expect(ids(search(tied, emptyQuery()).hits)).toEqual(['m', 'z']);
  });

  it('does not mutate the candidate list', () => {
    const copy = [...PETS];
    search(PETS, emptyQuery());
    expect(PETS).toEqual(copy);
  });

  it('ignores the reserved text field', () => {
    const result = search(PETS, { sort: 'newest', filters: {}, text: 'luna' });
    expect(result.total).toBe(5);
  });
});

describe('aggregations', () => {
  it('counts every facet over all candidates when there are no filters', () => {
    const { aggregations } = search(PETS, emptyQuery());
    expect(aggregations.species).toEqual({ cat: 3, dog: 2 });
    expect(aggregations.lifeStages).toEqual({ young: 3, adult: 1, senior: 1 });
    expect(aggregations.zones).toEqual({ sarco: 3, queru: 2 });
  });

  it('applies the other filters to a facet but not its own', () => {
    const { aggregations } = search(PETS, { sort: 'newest', filters: { species: ['cat'], zones: ['sarco'] } });
    // species ignores its own filter, keeps the zone one
    expect(aggregations.species).toEqual({ cat: 2, dog: 1 });
    // zones ignores its own filter, keeps the species one
    expect(aggregations.zones).toEqual({ sarco: 2, queru: 1 });
    // life stages apply both filters
    expect(aggregations.lifeStages).toEqual({ young: 1, adult: 1 });
  });

  it('only lists values that appear in the candidates', () => {
    expect(search([], emptyQuery()).aggregations).toEqual({ species: {}, lifeStages: {}, zones: {} });
  });
});

describe('hasActiveFilters', () => {
  it('is false for no filters or empty lists, true otherwise', () => {
    expect(hasActiveFilters({})).toBe(false);
    expect(hasActiveFilters({ species: [], zones: [] })).toBe(false);
    expect(hasActiveFilters({ zones: ['sarco'] })).toBe(true);
  });
});
