import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { zoneExists } from '../data/zones';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { checkIntegrity } from '../domain/validation/integrity';
import { LIMITS } from '../domain/validation/result';
import { createAdoptionService, type AdoptionService } from './adoptionService';

let db: Persistence;
let service: AdoptionService;

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  service = createAdoptionService(db);
});

describe('adoptionService.request (RF-014)', () => {
  it('creates a pending request that the owner has not seen and the requester has (CA-005 base)', () => {
    const before = db.requests.get().length;
    const result = service.request('usr-pablo', 'pet-rocky', '  Tengo patio  ');
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.request).toMatchObject({
      petId: 'pet-rocky',
      requesterId: 'usr-pablo',
      status: 'pending',
      message: 'Tengo patio',
      closeReason: null,
      resolvedAt: null,
      seenByOwner: false,
    });
    expect(db.requests.get()).toHaveLength(before + 1);
    const data = { users: db.users.get(), pets: db.pets.get(), requests: db.requests.get(), favorites: db.favorites.get(), photos: db.photos.get() };
    expect(checkIntegrity(data, zoneExists)).toEqual([]);
  });

  it('gives each request its own id and records the requester as author (INV-01)', () => {
    const first = service.request('usr-pablo', 'pet-rocky');
    const second = service.request('usr-pablo', 'pet-luna');
    if (!first.ok || !second.ok) throw new Error('expected success');
    expect(first.request.id).not.toBe(second.request.id);
    expect(first.request.id).not.toBe('usr-pablo');
    expect(first.request.updatedBy).toBe('usr-pablo');
  });

  it('stores an empty message as null', () => {
    const result = service.request('usr-pablo', 'pet-rocky', '   ');
    expect(result.ok && result.request.message).toBeNull();
  });

  it('refuses the user\'s own pet (RN-004, CA-007)', () => {
    expect(service.request('usr-luis', 'pet-rocky')).toEqual({ ok: false, reason: 'own_pet' });
  });

  it('refuses an unavailable pet, also when it changed a moment ago (RN-011, CA-005)', () => {
    const rocky = db.pets.getById('pet-rocky')!;
    db.pets.update('pet-rocky', { available: false }, rocky.version, 'usr-luis');
    expect(service.request('usr-pablo', 'pet-rocky')).toEqual({ ok: false, reason: 'unavailable' });
    expect(db.requests.get().some((r) => r.requesterId === 'usr-pablo')).toBe(false);
  });

  it.each([
    ['pending', 'usr-marta', 'pet-rocky'],
    ['accepted', 'usr-marta', 'pet-nina'],
    ['rejected', 'usr-marta', 'pet-bruno'],
  ])('refuses a second request when one exists, even %s (RN-007)', (_state, user, pet) => {
    // pet-nina and pet-bruno are unavailable: make them available so only RN-007 can refuse.
    for (const id of ['pet-nina', 'pet-bruno']) {
      const p = db.pets.getById(id)!;
      db.pets.update(id, { available: true }, p.version, 'system');
    }
    expect(service.request(user, pet)).toEqual({ ok: false, reason: 'already_requested' });
  });

  it('refuses a message over the limit (RF-014)', () => {
    const result = service.request('usr-pablo', 'pet-rocky', 'x'.repeat(LIMITS.message + 1));
    expect(result).toEqual({ ok: false, reason: 'message_too_long' });
  });

  it('refuses unknown pets or users', () => {
    expect(service.request('usr-pablo', 'pet-nope')).toEqual({ ok: false, reason: 'not_found' });
    expect(service.request('usr-nope', 'pet-rocky')).toEqual({ ok: false, reason: 'not_found' });
  });
});

describe('accept / reject (RF-017, RF-018)', () => {
  const owner = 'usr-ana';
  const requestOn = (petId: string, userId: string) => {
    const result = service.request(userId, petId);
    if (!result.ok) throw new Error(`request failed: ${result.reason}`);
    return result.request;
  };
  const byUser = (petId: string, userId: string) =>
    db.requests.get().find((r) => r.petId === petId && r.requesterId === userId)!;

  it('accepts one, closes the others as «pet adopted» and makes the pet unavailable (CA-002)', () => {
    requestOn('pet-luna', 'usr-luis');
    const marta = requestOn('pet-luna', 'usr-marta');
    requestOn('pet-luna', 'usr-pablo');

    const result = service.accept(owner, marta.id);
    expect(result).toMatchObject({ ok: true, closed: 2 });

    expect(byUser('pet-luna', 'usr-marta')).toMatchObject({ status: 'accepted', seenByRequester: false });
    expect(byUser('pet-luna', 'usr-marta').resolvedAt).not.toBeNull();
    for (const user of ['usr-luis', 'usr-pablo']) {
      expect(byUser('pet-luna', user)).toMatchObject({ status: 'rejected', closeReason: 'pet_adopted', updatedBy: 'system' });
    }
    expect(db.pets.getById('pet-luna')?.available).toBe(false);
    expect(db.requests.get().filter((r) => r.petId === 'pet-luna' && r.status === 'pending')).toEqual([]);
  });

  it('keeps the data consistent with the invariants after accepting', () => {
    requestOn('pet-luna', 'usr-luis');
    const marta = requestOn('pet-luna', 'usr-marta');
    service.accept(owner, marta.id);
    const data = { users: db.users.get(), pets: db.pets.get(), requests: db.requests.get(), favorites: db.favorites.get(), photos: db.photos.get() };
    expect(checkIntegrity(data, zoneExists)).toEqual([]);
  });

  it('rejects one and keeps the pet available; the user cannot ask again (CA-003)', () => {
    const pablo = requestOn('pet-luna', 'usr-pablo');
    expect(service.reject(owner, pablo.id)).toMatchObject({ ok: true });
    expect(byUser('pet-luna', 'usr-pablo')).toMatchObject({ status: 'rejected', closeReason: null, updatedBy: owner });
    expect(db.pets.getById('pet-luna')?.available).toBe(true);
    expect(service.request('usr-pablo', 'pet-luna')).toEqual({ ok: false, reason: 'already_requested' });
  });

  it('refuses a second resolution of the same request and keeps the first (CA-006, RN-022)', () => {
    const pablo = requestOn('pet-luna', 'usr-pablo');
    service.accept(owner, pablo.id);
    expect(service.reject(owner, pablo.id)).toEqual({ ok: false, reason: 'already_resolved' });
    expect(byUser('pet-luna', 'usr-pablo').status).toBe('accepted');
    expect(service.accept(owner, pablo.id)).toEqual({ ok: false, reason: 'already_resolved' });
  });

  it('only the owner resolves (RN-012)', () => {
    const pablo = requestOn('pet-luna', 'usr-pablo');
    expect(service.accept('usr-luis', pablo.id)).toEqual({ ok: false, reason: 'not_owner' });
    expect(service.reject('usr-pablo', pablo.id)).toEqual({ ok: false, reason: 'not_owner' });
    expect(byUser('pet-luna', 'usr-pablo').status).toBe('pending');
  });

  it('refuses unknown requests', () => {
    expect(service.accept(owner, 'req-nope')).toEqual({ ok: false, reason: 'not_found' });
  });

  it('does not touch the request of another pet when accepting', () => {
    const luna = requestOn('pet-luna', 'usr-pablo');
    service.accept(owner, luna.id);
    expect(byUser('pet-rocky', 'usr-marta').status).toBe('pending');
  });
});
