import { describe, expect, it } from 'vitest';
import { getSeedData } from '../data/seed';
import type { Pet } from '../domain/types';
import { NO_FILTERS } from '../session/sessionStore';
import { browse, candidatesFor } from './browseService';

function pet(id: string, over: Partial<Pet>): Pet {
  const base = getSeedData().pets[0]!;
  return { ...base, id, createdAt: '2026-01-01T00:00:00.000Z', available: true, ownerId: 'owner', ...over };
}

describe('browseService (RF-008, RF-012, RN-005)', () => {
  const pets = [
    pet('a', { ownerId: 'me' }),
    pet('b', { available: false }),
    pet('c', { species: 'cat', lifeStage: 'young', zoneId: 'z1', createdAt: '2026-02-01T00:00:00.000Z' }),
    pet('d', { species: 'dog', lifeStage: 'young', zoneId: 'z1', createdAt: '2026-03-01T00:00:00.000Z' }),
  ];

  it('drops unavailable and own pets before searching (D-28)', () => {
    expect(candidatesFor(pets, 'me').map((p) => p.id).sort()).toEqual(['c', 'd']);
  });

  it('never carries the contact', () => {
    expect(candidatesFor(pets, 'me').every((p) => !('contact' in p))).toBe(true);
  });

  it('shows all candidates, newest first, without filters', () => {
    expect(browse(pets, 'me', NO_FILTERS).hits.map((p) => p.id)).toEqual(['d', 'c']);
  });

  it('combines species, life stage and zone with "and"', () => {
    const result = browse(pets, 'me', { species: 'cat', lifeStage: 'young', zoneId: 'z1' });
    expect(result.hits.map((p) => p.id)).toEqual(['c']);
  });

  it('returns nothing when no pet matches', () => {
    expect(browse(pets, 'me', { species: 'cat', lifeStage: 'senior', zoneId: null }).total).toBe(0);
  });
});
