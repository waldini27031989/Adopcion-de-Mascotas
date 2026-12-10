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
