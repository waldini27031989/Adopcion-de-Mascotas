import { getZoneById } from '../data/zones';
import type { Persistence } from '../data/persistence';
import { DomainError } from '../domain/errors';
import type { Pet } from '../domain/types';
import { validatePetForm, type PetFormField, type PetFormInput } from '../domain/validation/pet';
import type { FieldErrors } from '../domain/validation/result';
import { defaultPhotoAlt } from '../i18n/photoAlt';
import { newId } from '../lib/id';
import type { PhotoService } from './photoService';

/** Fields a publish can fail on: the form's plus the photos (RN-015). */
export type PublishField = PetFormField | 'photos';

export type PublishResult = { ok: true; pet: Pet } | { ok: false; errors: FieldErrors<PublishField> };

export interface PetService {
  /**
   * Publishes a pet for `ownerId`: available and visible at once (RN-021), owned by the actor
   * (RN-012). Photos and pet are written together or not at all (RNF-029, RNF-033); when the
   * photos do not fit it throws DomainError('storage_full') and nothing is saved (CA-019).
   */
  publish(ownerId: string, input: PetFormInput, photos: ReadonlyArray<{ src: string }>): PublishResult;
}

export function createPetService(db: Persistence, photoService: PhotoService): PetService {
  return {
    publish(ownerId, input, photos) {
      if (!db.users.getById(ownerId)) throw new DomainError('not_found', `user ${ownerId} does not exist`);

      const checked = validatePetForm(input);
      const errors: FieldErrors<PublishField> = checked.ok ? {} : { ...checked.errors };
      // Zone existence (INV-04, RN-014) and the first photo (INV-06) need data the pure validator lacks.
      const zone = checked.ok ? getZoneById(checked.value.zoneId) : undefined;
      if (checked.ok && !zone) errors.zoneId = 'invalid_option';
      if (photos.length === 0) errors.photos = 'required';
      if (!checked.ok || !zone || photos.length === 0) return { ok: false, errors };

      const form = checked.value;
      const petId = newId();
      const alt = defaultPhotoAlt({ ...form, zoneName: zone.name });

      // Photos first, then the pet; if the second write fails the first is undone (02 §5.2).
      const saved = photoService.addPhotos(
        petId,
        photos.map((photo) => ({ src: photo.src, alt })),
        ownerId,
      );
      try {
        const pet = db.transact((tx) => tx.pets.create({ ...form, ownerId, available: true }, ownerId, petId));
        return { ok: true, pet };
      } catch (error) {
        db.transactPhotos((tx) => saved.forEach((photo) => tx.photos.delete(photo.id)));
        throw error;
      }
    },
  };
}
