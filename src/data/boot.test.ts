import { beforeEach, describe, expect, it } from 'vitest';
import { checkIntegrity } from '../domain/validation/integrity';
import { bootstrap, inspectStorage } from './boot';
import { DB_KEY, PHOTOS_KEY } from './db/schema';
import { createPersistence, type Persistence } from './persistence';
import { getSeedData } from './seed';
import { MemoryAdapter } from './storage/MemoryAdapter';
import { getZones, zoneExists } from './zones';

let adapter: MemoryAdapter;
let db: Persistence;

beforeEach(() => {
  adapter = new MemoryAdapter();
  db = createPersistence(adapter);
});

// Keys are the files that exist under public/ (resolved by Vite at test time).
const bundledFiles = Object.keys(import.meta.glob('/public/seed/pets/*.jpg'));

describe('seed data (03 §9)', () => {
  const seed = getSeedData();

  it('has the proposed composition', () => {
    expect(seed.users).toHaveLength(4);
    expect(seed.pets).toHaveLength(12);
    expect(seed.pets.filter((p) => p.species === 'dog')).toHaveLength(7);
    expect(seed.pets.filter((p) => p.species === 'cat')).toHaveLength(5);
    expect(new Set(seed.pets.map((p) => p.lifeStage))).toEqual(new Set(['puppy', 'young', 'adult', 'senior']));
    expect(seed.pets.filter((p) => !p.available).map((p) => p.name).sort()).toEqual(['Bruno', 'Nina']);
    expect(seed.requests.map((r) => r.status).sort()).toEqual(['accepted', 'pending', 'rejected']);
    expect(seed.favorites).toHaveLength(3);
  });

  it('spreads pets over at least six zones including Tiquipaya', () => {
    const zoneIds = new Set(seed.pets.map((p) => p.zoneId));
    expect(zoneIds.size).toBeGreaterThanOrEqual(6);
    expect([...zoneIds].some((id) => id.startsWith('tiquipaya--'))).toBe(true);
  });

  it('uses fixed ids, sample users and static photos', () => {
    expect(seed.users.every((u) => u.isSample && u.id.startsWith('usr-'))).toBe(true);
    expect(seed.photos.every((p) => p.kind === 'static' && p.src.startsWith('seed/pets/'))).toBe(true);
    expect(getSeedData()).toEqual(seed);
  });

  it('points every photo to a bundled file', () => {
    for (const photo of seed.photos) {
      expect(bundledFiles, photo.src).toContain(`/public/${photo.src}`);
    }
  });

  it('satisfies every checked invariant', () => {
    expect(checkIntegrity(seed, zoneExists)).toEqual([]);
    expect(getZones().length).toBe(453);
  });
});

describe('bootstrap (RF-021, RN-020)', () => {
  it('loads the seed when nothing is stored', () => {
    expect(inspectStorage(db)).toBe('empty');
    expect(bootstrap(db)).toBe('empty');
    expect(db.pets.get()).toHaveLength(12);
    expect(inspectStorage(db)).toBe('valid');
  });

  it('keeps saved data and never reloads the seed (CA-015)', () => {
    bootstrap(db);
    const luna = db.pets.getById('pet-luna')!;
    const pipo = db.pets.create({ ...luna, name: 'Pipo' } as never, 'usr-ana');
    db.photos.create({ petId: pipo.id, order: 0, kind: 'static', src: 'seed/pets/pet-luna-1.jpg', alt: 'Pipo' }, 'usr-ana');
    const before = [adapter.getItem(DB_KEY), adapter.getItem(PHOTOS_KEY)];

    const reopened = createPersistence(adapter); // "reload"
    expect(bootstrap(reopened)).toBe('valid');
    expect([adapter.getItem(DB_KEY), adapter.getItem(PHOTOS_KEY)]).toEqual(before);
    expect(reopened.pets.get().some((p) => p.name === 'Pipo')).toBe(true);
  });
});

describe('corrupt data (CA-021, RNF-034)', () => {
  const corruptCases: Array<[string, () => void]> = [
    ['unreadable adopt.db', () => adapter.setItem(DB_KEY, '{nope')],
    ['unknown schemaVersion', () => adapter.setItem(DB_KEY, JSON.stringify({ ...JSON.parse(adapter.getItem(DB_KEY)!), schemaVersion: 9 }))],
    ['missing adopt.photos', () => adapter.removeItem(PHOTOS_KEY)],
    ['unreadable adopt.photos', () => adapter.setItem(PHOTOS_KEY, 'garbage')],
    ['pet with a dangling owner (INV-02)', () => {
      const raw = JSON.parse(adapter.getItem(DB_KEY)!);
      raw.pets[0].ownerId = 'usr-ghost';
      adapter.setItem(DB_KEY, JSON.stringify(raw));
    }],
    ['photo of a missing pet (INV-07)', () => {
      const raw = JSON.parse(adapter.getItem(PHOTOS_KEY)!);
      raw.photos[0].petId = 'pet-ghost';
      adapter.setItem(PHOTOS_KEY, JSON.stringify(raw));
    }],
  ];

  it.each(corruptCases)('reports %s as corrupt and leaves storage untouched', (_label, damage) => {
    bootstrap(db);
    damage();
    const before = [adapter.getItem(DB_KEY), adapter.getItem(PHOTOS_KEY)];
    expect(bootstrap(createPersistence(adapter))).toBe('corrupt');
    expect([adapter.getItem(DB_KEY), adapter.getItem(PHOTOS_KEY)]).toEqual(before);
  });

  it('lets the user restore the demo data afterwards (RF-022)', () => {
    adapter.setItem(DB_KEY, '{nope');
    expect(bootstrap(db)).toBe('corrupt');
    db.reset(getSeedData());
    expect(inspectStorage(db)).toBe('valid');
  });
});

describe('checkIntegrity', () => {
  const broken = (mutate: (s: ReturnType<typeof getSeedData>) => void) => {
    const seed = getSeedData();
    mutate(seed);
    return checkIntegrity(seed, zoneExists).map((v) => v.invariant);
  };

  it('detects each broken rule', () => {
    expect(broken((s) => s.pets.push({ ...s.pets[0]! }))).toContain('INV-01');
    expect(broken((s) => (s.pets[0]!.zoneId = 'nowhere'))).toContain('INV-04');
    expect(broken((s) => (s.users[1]!.phone = s.users[0]!.phone))).toContain('INV-05');
    expect(broken((s) => (s.photos = s.photos.filter((p) => p.petId !== 'pet-luna')))).toContain('INV-06');
    expect(broken((s) => s.requests.push({ ...s.requests[0]!, id: 'req-dup' }))).toContain('INV-08');
    expect(broken((s) => (s.requests[0]!.requesterId = 'usr-luis'))).toContain('INV-09');
    expect(broken((s) => (s.requests[1]!.petId = 'pet-bruno'))).toContain('INV-08');
    expect(broken((s) => (s.pets.find((p) => p.id === 'pet-rocky')!.available = false))).toContain('INV-12');
    expect(broken((s) => (s.requests[0]!.closeReason = 'pet_adopted'))).toContain('INV-13');
    expect(broken((s) => (s.requests[0]!.resolvedAt = '2026-02-01T00:00:00.000Z'))).toContain('INV-14');
    expect(broken((s) => s.favorites.push({ ...s.favorites[0]!, id: 'fav-dup' }))).toContain('INV-15');
    expect(broken((s) => (s.favorites[0]!.userId = 'usr-ghost'))).toContain('INV-16');
  });

  it('detects two accepted requests on one pet (INV-10)', () => {
    expect(
      broken((s) => s.requests.push({ ...s.requests[1]!, id: 'req-2', requesterId: 'usr-pablo' })),
    ).toContain('INV-10');
  });
});
