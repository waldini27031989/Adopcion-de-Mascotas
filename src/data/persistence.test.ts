import { beforeEach, describe, expect, it } from 'vitest';
import { DomainError } from '../domain/errors';
import type { Pet, User } from '../domain/types';
import { MemoryAdapter } from './storage/MemoryAdapter';
import { DB_KEY, PHOTOS_KEY } from './db/schema';
import { createPersistence, type InitialData, type Persistence } from './persistence';

let tick = 0;
const clock = {
  now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, tick++)).toISOString(),
  newId: () => `id-${tick++}`,
};

const userInput = (name: string): Omit<User, keyof import('../domain/types').ControlFields> => ({
  name,
  phone: '1',
  email: null,
  isSample: false,
});

const petInput = (ownerId: string): Omit<Pet, keyof import('../domain/types').ControlFields> => ({
  ownerId,
  name: 'Luna',
  species: 'dog',
  lifeStage: 'adult',
  sex: 'female',
  description: 'Calm.',
  zoneId: 'cochabamba--albarrancho',
  contact: { name: 'Ana', phone: '1', email: null },
  size: null,
  vaccinated: null,
  sterilized: null,
  goodWithKids: null,
  goodWithPets: null,
  available: true,
});

const emptyData: InitialData = { users: [], pets: [], requests: [], favorites: [], photos: [] };

let adapter: MemoryAdapter;
let db: Persistence;

const storedRev = () => JSON.parse(adapter.getItem(DB_KEY) ?? '{}').rev as number;
const catchError = (fn: () => unknown): DomainError => {
  try {
    fn();
  } catch (error) {
    return error as DomainError;
  }
  throw new Error('expected an error');
};

beforeEach(() => {
  tick = 0;
  adapter = new MemoryAdapter();
  db = createPersistence(adapter, clock);
  db.reset(emptyData);
});

describe('create / get', () => {
  it('assigns id, version 1, dates and updatedBy (03 §2)', () => {
    const user = db.users.create(userInput('Ana'), 'system');
    expect(user).toMatchObject({ version: 1, updatedBy: 'system', createdAt: user.updatedAt });
    expect(user.id).toMatch(/^id-/);
    expect(db.users.getById(user.id)).toEqual(user);
    expect(db.users.get()).toHaveLength(1);
  });

  it('bumps rev on every write', () => {
    expect(storedRev()).toBe(1);
    db.users.create(userInput('Ana'), 'system');
    expect(storedRev()).toBe(2);
  });
});

describe('update and version control (RN-018)', () => {
  it('increments version and sets updatedAt/updatedBy, keeping createdAt', () => {
    const created = db.users.create(userInput('Ana'), 'system');
    const updated = db.users.update(created.id, { name: 'Ana B' }, 1, created.id);
    expect(updated).toMatchObject({ name: 'Ana B', version: 2, createdAt: created.createdAt, updatedBy: created.id });
    expect(updated.updatedAt).not.toBe(created.updatedAt);
  });

  it('rejects a stale version without writing anything', () => {
    const created = db.users.create(userInput('Ana'), 'system');
    db.users.update(created.id, { name: 'Ana B' }, 1, 'x');
    const revBefore = storedRev();
    expect(catchError(() => db.users.update(created.id, { name: 'Ana C' }, 1, 'x')).code).toBe('version_conflict');
    expect(storedRev()).toBe(revBefore);
    expect(db.users.getById(created.id)?.name).toBe('Ana B');
  });

  it('cannot override control fields through changes', () => {
    const created = db.users.create(userInput('Ana'), 'system');
    const hostile = { name: 'Z', id: 'other', version: 99 } as never;
    const updated = db.users.update(created.id, hostile, 1, 'x');
    expect(updated).toMatchObject({ id: created.id, version: 2 });
  });

  it('fails with not_found for unknown ids', () => {
    expect(catchError(() => db.users.update('nope', {}, 1, 'x')).code).toBe('not_found');
    expect(catchError(() => db.users.delete('nope')).code).toBe('not_found');
  });
});

describe('delete', () => {
  it('removes the record', () => {
    const user = db.users.create(userInput('Ana'), 'system');
    db.users.delete(user.id);
    expect(db.users.get()).toHaveLength(0);
  });
});

describe('transact: all or nothing (RNF-029)', () => {
  it('writes every change of the operation in a single write', () => {
    const revBefore = storedRev();
    db.transact((tx) => {
      const owner = tx.users.create(userInput('Ana'), 'system');
      tx.pets.create(petInput(owner.id), owner.id);
    });
    expect(storedRev()).toBe(revBefore + 1);
    expect(db.users.get()).toHaveLength(1);
    expect(db.pets.get()).toHaveLength(1);
  });

  it('writes nothing when the operation throws a domain error', () => {
    const before = adapter.getItem(DB_KEY);
    const error = catchError(() =>
      db.transact((tx) => {
        tx.users.create(userInput('Ana'), 'system');
        throw new DomainError('rule_violation');
      }),
    );
    expect(error.code).toBe('rule_violation');
    expect(adapter.getItem(DB_KEY)).toBe(before);
  });

  it('returns the operation result', () => {
    expect(db.transact((tx) => tx.users.get().length)).toBe(0);
  });

  it('fails with version_conflict when another writer changed the key meanwhile', () => {
    const other = createPersistence(adapter, clock);
    const error = catchError(() =>
      db.transact((tx) => {
        other.users.create(userInput('Pablo'), 'system'); // interleaved write from "another tab"
        tx.users.create(userInput('Ana'), 'system');
      }),
    );
    expect(error.code).toBe('version_conflict');
    expect(db.users.get().map((u) => u.name)).toEqual(['Pablo']);
  });

  it('keeps the previous data when the quota is full (RNF-033)', () => {
    db.users.create(userInput('Ana'), 'system');
    const before = adapter.getItem(DB_KEY);
    adapter.setCapacity((before ?? '').length + (adapter.getItem(PHOTOS_KEY) ?? '').length + 5);
    const error = catchError(() => db.users.create(userInput('Pablo'), 'system'));
    expect(error.code).toBe('storage_full');
    expect(adapter.getItem(DB_KEY)).toBe(before);
    expect(db.users.get()).toHaveLength(1);
  });

  it('reports the space used and the capacity of the adapter (RNF-013)', () => {
    const before = db.usage().used;
    db.users.create(userInput('Ana'), 'system');
    adapter.setCapacity(1000);
    const usage = db.usage();
    expect(usage.used).toBeGreaterThan(before);
    expect(usage.capacity).toBe(1000);
  });
});

describe('transactAll (pet and photos together)', () => {
  const photoInput = (petId: string) => ({ petId, order: 0, kind: 'data' as const, src: 'data:x', alt: 'x' });

  it('writes both keys', () => {
    const user = db.users.create(userInput('Ana'), 'system');
    db.transactAll((tx) => {
      const pet = tx.pets.create(petInput(user.id), user.id);
      tx.photos.create(photoInput(pet.id), user.id);
    });
    expect(db.pets.get()).toHaveLength(1);
    expect(db.photos.get()).toHaveLength(1);
  });

  it('writes neither when the operation throws', () => {
    const before = [adapter.getItem(DB_KEY), adapter.getItem(PHOTOS_KEY)];
    expect(() =>
      db.transactAll((tx) => {
        tx.users.create(userInput('Pablo'), 'system');
        throw new Error('boom');
      }),
    ).toThrow('boom');
    expect([adapter.getItem(DB_KEY), adapter.getItem(PHOTOS_KEY)]).toEqual(before);
  });

  it('puts the db key back when the photos do not fit (RNF-033)', () => {
    const user = db.users.create(userInput('Ana'), 'system');
    const before = adapter.getItem(DB_KEY);
    const photosBefore = adapter.getItem(PHOTOS_KEY);
    adapter.setCapacity((before ?? '').length + (photosBefore ?? '').length + 300);
    const error = catchError(() =>
      db.transactAll((tx) => {
        const pet = tx.pets.create(petInput(user.id), user.id);
        tx.photos.create({ ...photoInput(pet.id), src: 'x'.repeat(2000) }, user.id);
      }),
    );
    expect(error.code).toBe('storage_full');
    expect(adapter.getItem(DB_KEY)).toBe(before);
    expect(adapter.getItem(PHOTOS_KEY)).toBe(photosBefore);
  });

  it('does not touch what another writer saved when the db write itself conflicts', () => {
    const other = createPersistence(adapter, clock);
    const error = catchError(() =>
      db.transactAll((tx) => {
        other.users.create(userInput('Pablo'), 'system'); // interleaved write from "another tab"
        tx.users.create(userInput('Ana'), 'system');
      }),
    );
    expect(error.code).toBe('version_conflict');
    expect(db.users.get().map((u) => u.name)).toEqual(['Pablo']);
  });
});

describe('subscribe', () => {
  it('notifies after writes and stops after unsubscribe', () => {
    let calls = 0;
    const off = db.subscribe(() => calls++);
    db.users.create(userInput('Ana'), 'system');
    expect(calls).toBe(1);
    off();
    db.users.create(userInput('Pablo'), 'system');
    expect(calls).toBe(1);
  });

  it('does not notify when the operation fails', () => {
    let calls = 0;
    db.subscribe(() => calls++);
    catchError(() => db.transact(() => { throw new DomainError('rule_violation'); }));
    expect(calls).toBe(0);
  });
});

describe('photos store', () => {
  it('lives under its own key and does not touch adopt.db', () => {
    const revBefore = storedRev();
    db.photos.create({ petId: 'p', order: 0, kind: 'static', src: 'a.jpg', alt: 'a' }, 'u');
    expect(storedRev()).toBe(revBefore);
    expect(db.photos.get()).toHaveLength(1);
    db.transactPhotos((tx) => tx.photos.delete(db.photos.get()[0]!.id));
    expect(db.photos.get()).toHaveLength(0);
  });
});

describe('reset and corrupt data', () => {
  it('replaces everything and continues the rev count', () => {
    db.users.create(userInput('Ana'), 'system');
    const seedUser = { ...db.users.get()[0]!, id: 'usr-seed' };
    db.reset({ ...emptyData, users: [seedUser] });
    expect(db.users.get().map((u) => u.id)).toEqual(['usr-seed']);
    expect(storedRev()).toBe(3);
  });

  it('restores the previous state if the second key cannot be written', () => {
    db.users.create(userInput('Ana'), 'system');
    const before = [adapter.getItem(DB_KEY), adapter.getItem(PHOTOS_KEY)];
    adapter.setCapacity(before.join('').length + 1);
    const big = { ...emptyData, users: Array.from({ length: 20 }, (_, i) => ({ ...db.users.get()[0]!, id: `u${i}` })) };
    expect(catchError(() => db.reset(big)).code).toBe('storage_full');
    expect([adapter.getItem(DB_KEY), adapter.getItem(PHOTOS_KEY)]).toEqual(before);
  });

  it('reports missing data as corrupt and hasData as false', () => {
    const fresh = createPersistence(new MemoryAdapter(), clock);
    expect(fresh.hasData()).toBe(false);
    expect(catchError(() => fresh.users.get()).code).toBe('corrupt_data');
  });

  it.each([
    ['unreadable JSON', '{nope'],
    ['unknown schemaVersion', JSON.stringify({ schemaVersion: 2, rev: 1, users: [], pets: [], requests: [], favorites: [] })],
    ['missing collection', JSON.stringify({ schemaVersion: 1, rev: 1, users: [], pets: [], requests: [] })],
    ['record without control fields', JSON.stringify({ schemaVersion: 1, rev: 1, users: [{ id: 'a' }], pets: [], requests: [], favorites: [] })],
  ])('treats %s as corrupt', (_label, text) => {
    adapter.setItem(DB_KEY, text);
    expect(catchError(() => db.users.get()).code).toBe('corrupt_data');
    expect(catchError(() => db.users.create(userInput('Ana'), 'system')).code).toBe('corrupt_data');
  });

  it('sees changes written by another instance on the same storage', () => {
    const other = createPersistence(adapter, clock);
    other.users.create(userInput('Pablo'), 'system');
    expect(db.users.get().map((u) => u.name)).toEqual(['Pablo']);
  });
});
