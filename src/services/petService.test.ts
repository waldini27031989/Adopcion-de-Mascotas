import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { zoneExists } from '../data/zones';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { checkIntegrity } from '../domain/validation/integrity';
import { createPetService, type PetService } from './petService';
import { createPhotoService } from './photoService';

let storage: MemoryAdapter;
let db: Persistence;
let service: PetService;
let ownerId: string;

const valid = {
  name: 'Pipo',
  species: 'cat',
  lifeStage: 'young',
  sex: 'male',
  description: 'Juguetón y cariñoso.',
  zoneId: 'cochabamba--albarrancho',
  contactName: 'Ana Flores',
  contactPhone: '71234567',
  contactEmail: '',
};
const photo = { src: 'data:image/jpeg;base64,AAAA' };

beforeEach(() => {
  storage = new MemoryAdapter();
  db = createPersistence(storage);
  db.reset(getSeedData());
  const processor = { render: () => Promise.reject(new Error('unused')) };
  service = createPetService(db, createPhotoService(db, processor));
  ownerId = db.users.get().find((u) => u.name === 'Ana Flores')?.id ?? '';
});

describe('publish (RF-004)', () => {
  it('creates an available pet owned by the actor, with its photo and a generated alt (RN-021, RN-012)', () => {
    const result = service.publish(ownerId, valid, [photo]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.pet).toMatchObject({ name: 'Pipo', ownerId, available: true, version: 1, updatedBy: ownerId });
    expect(result.pet.contact).toEqual({ name: 'Ana Flores', phone: '71234567', email: null });
    const photos = db.photos.get().filter((p) => p.petId === result.pet.id);
    expect(photos).toHaveLength(1);
    expect(photos[0]).toMatchObject({ order: 0, kind: 'data', alt: 'Pipo, gato joven en Albarrancho' });
    expect(db.pets.getById(result.pet.id)).toBeDefined();
  });

  it('keeps the order of the photos, the first being the cover', () => {
    const result = service.publish(ownerId, valid, [{ src: 'data:a' }, { src: 'data:b' }]);
    if (!result.ok) throw new Error('expected success');
    const sorted = db.photos.get().filter((p) => p.petId === result.pet.id).sort((a, b) => a.order - b.order);
    expect(sorted.map((p) => p.src)).toEqual(['data:a', 'data:b']);
  });

  it('leaves the data consistent with the model invariants', () => {
    service.publish(ownerId, valid, [photo]);
    const data = { users: db.users.get(), pets: db.pets.get(), requests: db.requests.get(), favorites: db.favorites.get(), photos: db.photos.get() };
    expect(checkIntegrity(data, zoneExists)).toEqual([]);
  });

  it('asks for at least one photo and saves nothing (RN-015)', () => {
    const before = db.pets.get().length;
    const result = service.publish(ownerId, valid, []);
    expect(result).toEqual({ ok: false, errors: { photos: 'required' } });
    expect(db.pets.get()).toHaveLength(before);
  });

  it('reports every missing required field at once (RN-015)', () => {
    const result = service.publish(ownerId, {}, []);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(
      ['contact', 'contactName', 'description', 'lifeStage', 'name', 'photos', 'sex', 'species', 'zoneId'].sort(),
    );
  });

  it('rejects species other than dog or cat (RN-001)', () => {
    const result = service.publish(ownerId, { ...valid, species: 'rabbit' }, [photo]);
    expect(result).toEqual({ ok: false, errors: { species: 'invalid_option' } });
  });

  it('rejects a zone that is not in the catalog (RN-014)', () => {
    const result = service.publish(ownerId, { ...valid, zoneId: 'nowhere' }, [photo]);
    expect(result).toEqual({ ok: false, errors: { zoneId: 'invalid_option' } });
  });

  it('stores text with markup literally, without altering it (CA-022, RNF-004)', () => {
    const script = '<script>alert(1)</script> <b>hola</b>';
    const result = service.publish(ownerId, { ...valid, name: '<img src=x onerror=alert(1)>', description: script }, [photo]);
    if (!result.ok) throw new Error('expected success');
    expect(result.pet.description).toBe(script);
    expect(result.pet.name).toBe('<img src=x onerror=alert(1)>');
  });

  it('refuses an owner that does not exist (RN-012)', () => {
    expect(() => service.publish('ghost', valid, [photo])).toThrowError(expect.objectContaining({ code: 'not_found' }));
  });

  it('saves nothing and keeps existing data when the photos do not fit (CA-019, RNF-033)', () => {
    const before = { db: storage.getItem('adopt.db'), photos: storage.getItem('adopt.photos') };
    storage.setCapacity(storage.usage().used + 100);
    const big = { src: 'x'.repeat(5000) };
    expect(() => service.publish(ownerId, valid, [big])).toThrowError(expect.objectContaining({ code: 'storage_full' }));
    expect(storage.getItem('adopt.db')).toBe(before.db);
    expect(storage.getItem('adopt.photos')).toBe(before.photos);
  });

  it('undoes the photos when the pet itself cannot be written', () => {
    const before = storage.getItem('adopt.photos');
    // Room for the photos (a few hundred characters) but not for the pet record.
    const photosLength = (before ?? '').length;
    storage.setCapacity(storage.usage().used + 400);
    const result = () => service.publish(ownerId, valid, [{ src: 'x'.repeat(100) }]);
    expect(result).toThrowError(expect.objectContaining({ code: 'storage_full' }));
    expect((storage.getItem('adopt.photos') ?? '').length).toBe(photosLength);
    expect(db.photos.get().some((p) => p.src === 'x'.repeat(100))).toBe(false);
  });
});

describe('update (RF-005; RN-012, RN-018)', () => {
  const lunaId = 'pet-luna';
  const form = (over: Record<string, unknown> = {}) => ({
    ...valid,
    name: 'Luna',
    species: 'dog',
    lifeStage: 'adult',
    sex: 'female',
    ...over,
  });
  const photosOf = (petId: string) =>
    db.photos.get().filter((p) => p.petId === petId).sort((a, b) => a.order - b.order);
  const keepAll = (petId: string) => photosOf(petId).map((p) => ({ kind: 'keep' as const, photoId: p.id }));

  it('changes the data, bumps the version and records who did it', () => {
    const luna = db.pets.getById(lunaId)!;
    const result = service.update(ownerId, lunaId, luna.version, form({ description: 'Nueva descripción.' }), keepAll(lunaId));
    if (!result.ok) throw new Error('expected success');
    expect(result.pet).toMatchObject({ description: 'Nueva descripción.', version: luna.version + 1, updatedBy: ownerId });
    expect(db.pets.getById(lunaId)?.description).toBe('Nueva descripción.');
    expect(result.pet.available).toBe(luna.available);
    expect(result.pet.ownerId).toBe(ownerId);
  });

  it('refuses to overwrite a pet changed since the form was opened (CA-017, RN-018)', () => {
    const opened = db.pets.getById(lunaId)!.version;
    service.update(ownerId, lunaId, opened, form({ description: 'Primera pestaña.' }), keepAll(lunaId));
    const attempt = () => service.update(ownerId, lunaId, opened, form({ description: 'Segunda pestaña.' }), keepAll(lunaId));
    expect(attempt).toThrowError(expect.objectContaining({ code: 'version_conflict' }));
    expect(db.pets.getById(lunaId)?.description).toBe('Primera pestaña.');
  });

  it('reorders photos and moves the cover with the first one', () => {
    const [first, second, ...rest] = photosOf(lunaId);
    const swapped = [second, first, ...rest].map((p) => ({ kind: 'keep' as const, photoId: p!.id }));
    service.update(ownerId, lunaId, db.pets.getById(lunaId)!.version, form(), swapped);
    expect(photosOf(lunaId).map((p) => p.id).slice(0, 2)).toEqual([second!.id, first!.id]);
    expect(photosOf(lunaId).map((p) => p.order)).toEqual(photosOf(lunaId).map((_, i) => i));
  });

  it('removes the photos left out and adds the new ones with a generated alt', () => {
    const [keep] = photosOf(lunaId);
    const result = service.update(ownerId, lunaId, db.pets.getById(lunaId)!.version, form(), [
      { kind: 'keep', photoId: keep!.id },
      { kind: 'add', src: 'data:image/jpeg;base64,NEW' },
    ]);
    expect(result.ok).toBe(true);
    const after = photosOf(lunaId);
    expect(after).toHaveLength(2);
    expect(after[1]).toMatchObject({ src: 'data:image/jpeg;base64,NEW', kind: 'data', order: 1 });
    expect(after[1]?.alt).toBe('Luna, perra adulta en Albarrancho');
  });

  it('always keeps at least one photo (INV-06)', () => {
    const version = db.pets.getById(lunaId)!.version;
    const before = photosOf(lunaId).length;
    expect(service.update(ownerId, lunaId, version, form(), [])).toEqual({ ok: false, errors: { photos: 'required' } });
    expect(photosOf(lunaId)).toHaveLength(before);
  });

  it('validates the form like a publication (RN-015, RN-001)', () => {
    const result = service.update(ownerId, lunaId, 1, form({ name: '', species: 'rabbit' }), keepAll(lunaId));
    expect(result).toEqual({ ok: false, errors: { name: 'required', species: 'invalid_option' } });
  });

  it('only the owner can edit (RN-012)', () => {
    const other = db.users.get().find((u) => u.id !== ownerId)!.id;
    const attempt = () => service.update(other, lunaId, 1, form(), keepAll(lunaId));
    expect(attempt).toThrowError(expect.objectContaining({ code: 'rule_violation' }));
  });

  it('rejects photos that are not the pet\'s', () => {
    const foreign = photosOf('pet-rocky')[0]!;
    const attempt = () =>
      service.update(ownerId, lunaId, 1, form(), [...keepAll(lunaId), { kind: 'keep', photoId: foreign.id }]);
    expect(attempt).toThrowError(expect.objectContaining({ code: 'rule_violation' }));
  });

  it('saves neither pet nor photos when the new photos do not fit (RNF-033)', () => {
    const before = [storage.getItem('adopt.db'), storage.getItem('adopt.photos')];
    storage.setCapacity(storage.usage().used + 200);
    const attempt = () =>
      service.update(ownerId, lunaId, db.pets.getById(lunaId)!.version, form({ name: 'Otra' }), [
        ...keepAll(lunaId),
        { kind: 'add', src: 'x'.repeat(5000) },
      ]);
    expect(attempt).toThrowError(expect.objectContaining({ code: 'storage_full' }));
    expect([storage.getItem('adopt.db'), storage.getItem('adopt.photos')]).toEqual(before);
  });

  it('leaves the data consistent with the model invariants', () => {
    const [first, second] = photosOf(lunaId);
    service.update(ownerId, lunaId, db.pets.getById(lunaId)!.version, form(), [
      { kind: 'keep', photoId: second!.id },
      { kind: 'add', src: 'data:new' },
      { kind: 'keep', photoId: first!.id },
    ]);
    const data = { users: db.users.get(), pets: db.pets.get(), requests: db.requests.get(), favorites: db.favorites.get(), photos: db.photos.get() };
    expect(checkIntegrity(data, zoneExists)).toEqual([]);
  });
});

describe('setAvailability (RF-006; RN-010, RN-012, RN-013)', () => {
  const requestsOf = (petId: string) => db.requests.get().filter((r) => r.petId === petId);

  it('marks a pet unavailable and back to available without deleting anything (RN-013)', () => {
    const pets = db.pets.get().length;
    const off = service.setAvailability(ownerId, 'pet-luna', false, db.pets.getById('pet-luna')!.version);
    expect(off.pet.available).toBe(false);
    expect(off.closed).toBe(0);
    const on = service.setAvailability(ownerId, 'pet-luna', true, off.pet.version);
    expect(on.pet.available).toBe(true);
    expect(db.pets.get()).toHaveLength(pets);
  });

  it('closes the pending requests as rejected by the system, in the same write (RN-010)', () => {
    const luis = db.users.get().find((u) => u.name === 'Pablo Soliz')!;
    // Two more pending requests on Luna from other users.
    const marta = db.users.get().find((u) => u.name === 'Marta Rojas')!;
    for (const requester of [luis, marta]) {
      db.requests.create(
        { petId: 'pet-luna', requesterId: requester.id, status: 'pending', message: null, closeReason: null, resolvedAt: null, seenByOwner: false, seenByRequester: true },
        requester.id,
      );
    }
    const result = service.setAvailability(ownerId, 'pet-luna', false, db.pets.getById('pet-luna')!.version);
    expect(result.closed).toBe(2);
    for (const request of requestsOf('pet-luna')) {
      expect(request).toMatchObject({ status: 'rejected', closeReason: 'pet_unavailable', seenByRequester: false, updatedBy: 'system' });
      expect(request.resolvedAt).not.toBeNull();
    }
  });

  it('does not touch requests that are already resolved, and going back keeps them closed (D-29)', () => {
    const owner = db.users.get().find((u) => u.id === db.pets.getById('pet-rocky')!.ownerId)!;
    const before = requestsOf('pet-rocky')[0]!;
    const off = service.setAvailability(owner.id, 'pet-rocky', false, db.pets.getById('pet-rocky')!.version);
    expect(off.closed).toBe(1);
    service.setAvailability(owner.id, 'pet-rocky', true, off.pet.version);
    expect(requestsOf('pet-rocky')[0]).toMatchObject({ id: before.id, status: 'rejected', closeReason: 'pet_unavailable' });
  });

  it('only the owner decides (RN-012)', () => {
    const other = db.users.get().find((u) => u.id !== ownerId)!.id;
    const attempt = () => service.setAvailability(other, 'pet-luna', false, 1);
    expect(attempt).toThrowError(expect.objectContaining({ code: 'rule_violation' }));
    expect(db.pets.getById('pet-luna')?.available).toBe(true);
  });

  it('rejects a stale version and changes nothing (RN-018)', () => {
    const version = db.pets.getById('pet-luna')!.version;
    service.setAvailability(ownerId, 'pet-luna', false, version);
    const attempt = () => service.setAvailability(ownerId, 'pet-luna', true, version);
    expect(attempt).toThrowError(expect.objectContaining({ code: 'version_conflict' }));
    expect(db.pets.getById('pet-luna')?.available).toBe(false);
  });

  it('reports a pet that does not exist', () => {
    expect(() => service.setAvailability(ownerId, 'ghost', false, 1)).toThrowError(expect.objectContaining({ code: 'not_found' }));
  });
});
