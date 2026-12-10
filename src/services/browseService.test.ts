import { describe, expect, it } from 'vitest';
import { getSeedData } from '../data/seed';
import type { Pet } from '../domain/types';
import { toPublicPet as toPublic } from '../domain/views';
import { NO_FILTERS } from '../session/sessionStore';
import { browse, candidatesFor, explorationQueue, groupByZone } from './browseService';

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

describe('explorationQueue (D-31, RN-017)', () => {
  const hits = ['a', 'b', 'c', 'd'].map((id) => ({ ...pet(id, {}), contact: undefined }) as never);
  const none = new Set<string>();

  it('keeps the search order when nothing is excluded', () => {
    expect(explorationQueue(hits, { passed: none, favorites: none, requested: none }).map((p) => p.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('leaves out passed, favorite and already requested pets', () => {
    const queue = explorationQueue(hits, { passed: new Set(['a']), favorites: new Set(['b']), requested: new Set(['c']) });
    expect(queue.map((p) => p.id)).toEqual(['d']);
  });
});

describe('groupByZone (RF-011, AD-15, RN-014)', () => {
  const zones = new Map([
    ['z1', { id: 'z1', name: 'Sarco', municipality: 'Cochabamba', province: 'Cercado', lat: -17.1, lng: -66.1 }],
    ['z2', { id: 'z2', name: 'Albarrancho', municipality: 'Cochabamba', province: 'Cercado', lat: -17.2, lng: -66.2 }],
  ]);
  const get = (id: string) => zones.get(id);
  const pets = [
    toPublic(pet('a', { zoneId: 'z2' })),
    toPublic(pet('b', { zoneId: 'z1' })),
    toPublic(pet('c', { zoneId: 'z1' })),
    toPublic(pet('d', { zoneId: 'unknown' })),
  ];

  it('makes one group per zone, with the biggest first, keeping the pets\' order', () => {
    const groups = groupByZone(pets, get);
    expect(groups.map((g) => [g.zone.id, g.pets.map((p) => p.id)])).toEqual([
      ['z1', ['b', 'c']],
      ['z2', ['a']],
    ]);
  });

  it('uses the zone\'s own point and nothing more exact', () => {
    const [first] = groupByZone(pets, get);
    expect([first!.zone.lat, first!.zone.lng]).toEqual([-17.1, -66.1]);
  });

  it('leaves out pets whose zone is unknown and returns nothing for no pets', () => {
    expect(groupByZone(pets, get).flatMap((g) => g.pets.map((p) => p.id))).not.toContain('d');
    expect(groupByZone([], get)).toEqual([]);
  });
});
