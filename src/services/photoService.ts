import { DomainError } from '../domain/errors';
import type { Photo } from '../domain/types';
import { PHOTO_LIMITS, isNearLimit, validatePhotoFile, type PhotoRejection } from '../domain/validation/photo';
import type { Persistence } from '../data/persistence';
import type { ImageProcessor } from '../lib/canvasImageProcessor';

export type { ImageProcessor } from '../lib/canvasImageProcessor';

export type PrepareResult = { ok: true; src: string } | { ok: false; reason: PhotoRejection };

export interface NewPhoto {
  src: string;
  alt: string;
}

export interface StorageStatus {
  used: number;
  capacity: number;
  /** True from 80 % of the capacity (02 §5.3). */
  nearLimit: boolean;
}

export interface PhotoService {
  /**
   * Validates the original file, shrinks it and re-compresses it until it is small enough to
   * store (D-40). Never throws for a bad file: the reason comes back in the result.
   */
  prepare(file: File): Promise<PrepareResult>;
  /** Appends photos to a pet in one write; fails whole with 'storage_full' if they do not fit (RNF-033). */
  addPhotos(petId: string, photos: readonly NewPhoto[], actorId: string): Photo[];
  /** Space taken and whether the warning applies (RNF-013). */
  status(): StorageStatus;
}

// Attempts from the best quality down; each side is tried in turn if the quality range is not enough.
const SIDES = [PHOTO_LIMITS.maxSide, 960, 720] as const;
const QUALITIES = [0.85, 0.75, 0.65, 0.55, 0.45, 0.35] as const;

export function createPhotoService(db: Persistence, processor: ImageProcessor): PhotoService {
  async function shrink(file: File): Promise<string> {
    let smallest: string | null = null;
    for (const side of SIDES) {
      const rendered = await processor.render(file, side);
      for (const quality of QUALITIES) {
        const dataUrl = rendered.toDataUrl(quality);
        if (dataUrl.length <= PHOTO_LIMITS.targetChars) return dataUrl;
        if (smallest === null || dataUrl.length < smallest.length) smallest = dataUrl;
      }
    }
    return smallest as string; // SIDES and QUALITIES are not empty
  }

  return {
    async prepare(file) {
      const rejection = validatePhotoFile(file);
      if (rejection) return { ok: false, reason: rejection };
      try {
        return { ok: true, src: await shrink(file) };
      } catch {
        return { ok: false, reason: 'unreadable' };
      }
    },

    addPhotos(petId, photos, actorId) {
      if (photos.length === 0) throw new DomainError('validation', 'no photos to add');
      return db.transactPhotos((tx) => {
        const next = tx.photos.get().filter((p) => p.petId === petId).length;
        return photos.map((photo, index) =>
          tx.photos.create({ petId, order: next + index, kind: 'data', src: photo.src, alt: photo.alt }, actorId),
        );
      });
    },

    status() {
      const { used, capacity } = db.usage();
      return { used, capacity, nearLimit: isNearLimit(used, capacity) };
    },
  };
}
