import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPersistence, type Persistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { PHOTO_LIMITS } from '../domain/validation/photo';
import { createPhotoService, type ImageProcessor, type PhotoService } from './photoService';

const file = (type = 'image/png', size = 1000) => new File([new Uint8Array(size)], 'a.png', { type });

/** Fake canvas: the encoded length depends on side and quality, so the retry loop is observable. */
function fakeProcessor(lengthOf: (side: number, quality: number) => number): ImageProcessor & {
  sides: number[];
  qualities: number[];
} {
  const sides: number[] = [];
  const qualities: number[] = [];
  return {
    sides,
    qualities,
    async render(_file, side) {
      sides.push(side);
      return {
        toDataUrl: (quality) => {
          qualities.push(quality);
          return 'x'.repeat(lengthOf(side, quality));
        },
      };
    },
  };
}

let storage: MemoryAdapter;
let db: Persistence;

beforeEach(() => {
  storage = new MemoryAdapter();
  db = createPersistence(storage);
  db.reset(getSeedData());
});

describe('prepare (D-40, RNF-013)', () => {
  it('rejects an unsupported format without touching the processor', async () => {
    const processor = fakeProcessor(() => 1);
    const service = createPhotoService(db, processor);
    expect(await service.prepare(file('image/gif'))).toEqual({ ok: false, reason: 'unsupported_format' });
    expect(processor.sides).toEqual([]);
  });

  it('rejects an original over 5 MB', async () => {
    const service = createPhotoService(db, fakeProcessor(() => 1));
    const big = file('image/jpeg', PHOTO_LIMITS.maxBytes + 1);
    expect(await service.prepare(big)).toEqual({ ok: false, reason: 'too_large' });
  });

  it('keeps the first encoding that is small enough, at the largest side and best quality', async () => {
    const processor = fakeProcessor(() => 1000);
    const result = await createPhotoService(db, processor).prepare(file());
    expect(result).toEqual({ ok: true, src: 'x'.repeat(1000) });
    expect(processor.sides).toEqual([PHOTO_LIMITS.maxSide]);
    expect(processor.qualities).toEqual([0.85]);
  });

  it('lowers the quality until the target size is reached', async () => {
    const processor = fakeProcessor((_side, q) => (q > 0.6 ? 400_000 : 100_000));
    const result = await createPhotoService(db, processor).prepare(file());
    expect(result).toMatchObject({ ok: true });
    expect(processor.qualities).toEqual([0.85, 0.75, 0.65, 0.55]);
    expect(processor.sides).toEqual([PHOTO_LIMITS.maxSide]);
  });

  it('shrinks the image further when quality alone is not enough', async () => {
    const processor = fakeProcessor((side) => (side === 720 ? 100_000 : 400_000));
    const result = await createPhotoService(db, processor).prepare(file());
    expect(result).toMatchObject({ ok: true });
    expect(processor.sides).toEqual([1280, 960, 720]);
  });

  it('returns the smallest attempt when none reaches the target', async () => {
    const processor = fakeProcessor((side, q) => 400_000 + side * 10 + q * 100);
    const result = await createPhotoService(db, processor).prepare(file());
    expect(result).toMatchObject({ ok: true });
    if (result.ok) expect(result.src.length).toBe(Math.round(400_000 + 720 * 10 + 0.35 * 100));
  });

  it('reports an unreadable image when decoding fails', async () => {
    const processor: ImageProcessor = {
      render: () => Promise.reject(new Error('decode failed')),
    };
    expect(await createPhotoService(db, processor).prepare(file())).toEqual({ ok: false, reason: 'unreadable' });
  });
});

describe('addPhotos and storage (CA-019, RNF-033)', () => {
  let service: PhotoService;
  const petId = 'pet-new';

  beforeEach(() => {
    service = createPhotoService(db, fakeProcessor(() => 1));
  });

  it('appends photos after the existing ones with consecutive order', () => {
    const created = service.addPhotos(petId, [{ src: 'data:a', alt: 'A' }, { src: 'data:b', alt: 'B' }], 'u1');
    expect(created.map((p) => p.order)).toEqual([0, 1]);
    expect(created.every((p) => p.kind === 'data')).toBe(true);
    const more = service.addPhotos(petId, [{ src: 'data:c', alt: 'C' }], 'u1');
    expect(more.map((p) => p.order)).toEqual([2]);
  });

  it('fails whole and leaves the existing data intact when the photos do not fit', () => {
    const before = storage.getItem('adopt.photos');
    const { used } = storage.usage();
    storage.setCapacity(used + 50);
    const subscriber = vi.fn();
    db.subscribe(subscriber);
    const attempt = () => service.addPhotos(petId, [{ src: 'x'.repeat(500), alt: 'A' }], 'u1');
    expect(attempt).toThrowError(expect.objectContaining({ code: 'storage_full' }));
    expect(storage.getItem('adopt.photos')).toBe(before);
    expect(db.photos.get().some((p) => p.petId === petId)).toBe(false);
    expect(subscriber).not.toHaveBeenCalled();
  });

  it('rejects an empty list', () => {
    expect(() => service.addPhotos(petId, [], 'u1')).toThrowError(expect.objectContaining({ code: 'validation' }));
  });
});

describe('status (80 % warning)', () => {
  it('does not warn below 80 % and warns from 80 %', () => {
    const service = createPhotoService(db, fakeProcessor(() => 1));
    const { used } = storage.usage();
    storage.setCapacity(Math.ceil(used / 0.7));
    expect(service.status().nearLimit).toBe(false);
    storage.setCapacity(Math.floor(used / 0.8));
    expect(service.status().nearLimit).toBe(true);
    expect(service.status().used).toBe(used);
  });
});
