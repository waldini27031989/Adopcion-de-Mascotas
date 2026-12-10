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
