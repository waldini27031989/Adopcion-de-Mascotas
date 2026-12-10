import { getZoneById } from '../data/zones';
import type { Persistence } from '../data/persistence';
import { DomainError } from '../domain/errors';
import type { Pet, Zone } from '../domain/types';
import { validatePetForm, type PetFormField, type PetFormInput, type PetFormValue } from '../domain/validation/pet';
import type { FieldErrors } from '../domain/validation/result';
import { defaultPhotoAlt } from '../i18n/photoAlt';
import { now } from '../lib/clock';
import { newId } from '../lib/id';
import type { PhotoService } from './photoService';

/** Fields a save can fail on: the form's plus the photos (RN-015). */
export type PublishField = PetFormField | 'photos';

export type PublishResult = { ok: true; pet: Pet } | { ok: false; errors: FieldErrors<PublishField> };

/** One entry of the final photo list of an edit; its position is its order, the first is the cover. */
export type PhotoChange = { kind: 'keep'; photoId: string } | { kind: 'add'; src: string };

export interface AvailabilityResult {
  pet: Pet;
  /** Pending requests closed because the pet stopped being available (RN-010). */
  closed: number;
}

export interface PetService {
  /**
   * Publishes a pet for `ownerId`: available and visible at once (RN-021), owned by the actor
   * (RN-012). Photos and pet are written together or not at all (RNF-029, RNF-033); when the
   * photos do not fit it throws DomainError('storage_full') and nothing is saved (CA-019).
   */
  publish(ownerId: string, input: PetFormInput, photos: ReadonlyArray<{ src: string }>): PublishResult;
  /**
   * Edits a pet of the actor (RN-012). `expectedVersion` is the version the form was opened with:
   * if the pet changed since, throws DomainError('version_conflict') and saves nothing (RN-018).
   * `photos` is the final list: kept ones are reordered, the ones left out are removed, new ones
   * are added; at least one must remain (INV-06).
   */
  update(
    actorId: string,
    petId: string,
    expectedVersion: number,
    input: PetFormInput,
    photos: readonly PhotoChange[],
  ): PublishResult;
  /**
   * Marks a pet of the actor as available or not (RN-012). Turning it off closes its pending
   * requests as rejected, reason «pet no longer available», in the same write (RN-010). Pets are
   * never deleted (RN-013).
   */
  setAvailability(actorId: string, petId: string, available: boolean, expectedVersion: number): AvailabilityResult;
}

interface CheckedForm {
  form: PetFormValue;
  zone: Zone;
}

export function createPetService(db: Persistence, photoService: PhotoService): PetService {
  /** Form rules plus the ones that need other data: the zone (INV-04, RN-014) and the first photo (INV-06). */
  function checkForm(input: PetFormInput, photoCount: number): CheckedForm | FieldErrors<PublishField> {
    const checked = validatePetForm(input);
    const errors: FieldErrors<PublishField> = checked.ok ? {} : { ...checked.errors };
    const zone = checked.ok ? getZoneById(checked.value.zoneId) : undefined;
    if (checked.ok && !zone) errors.zoneId = 'invalid_option';
    if (photoCount === 0) errors.photos = 'required';
    if (!checked.ok || !zone || photoCount === 0) return errors;
    return { form: checked.value, zone };
  }

  const isChecked = (result: CheckedForm | FieldErrors<PublishField>): result is CheckedForm => 'form' in result;

  function ownedPet(actorId: string, petId: string): Pet {
    const pet = db.pets.getById(petId);
    if (!pet) throw new DomainError('not_found', `pet ${petId} does not exist`);
    if (pet.ownerId !== actorId) throw new DomainError('rule_violation', 'only the owner can manage a pet (RN-012)');
    return pet;
  }

  return {
    publish(ownerId, input, photos) {
      if (!db.users.getById(ownerId)) throw new DomainError('not_found', `user ${ownerId} does not exist`);

      const checked = checkForm(input, photos.length);
      if (!isChecked(checked)) return { ok: false, errors: checked };

      const { form, zone } = checked;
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

    update(actorId, petId, expectedVersion, input, photos) {
      ownedPet(actorId, petId);
      const checked = checkForm(input, photos.length);
      if (!isChecked(checked)) return { ok: false, errors: checked };

      const { form, zone } = checked;
      const keptIds = photos.flatMap((change) => (change.kind === 'keep' ? [change.photoId] : []));
      const ownIds = new Set(db.photos.get().filter((p) => p.petId === petId).map((p) => p.id));
      if (new Set(keptIds).size !== keptIds.length || keptIds.some((id) => !ownIds.has(id))) {
        throw new DomainError('rule_violation', 'the photo list does not match the pet');
      }
      const alt = defaultPhotoAlt({ ...form, zoneName: zone.name });

      // Pet and photos live in two keys: written together or neither (RNF-029, RNF-033).
      const pet = db.transactAll((tx) => {
        const updated = tx.pets.update(petId, form, expectedVersion, actorId); // RN-018 check comes first
        for (const id of ownIds) if (!keptIds.includes(id)) tx.photos.delete(id);
        photos.forEach((change, order) => {
          if (change.kind === 'add') {
            tx.photos.create({ petId, order, kind: 'data', src: change.src, alt }, actorId);
            return;
          }
          const current = tx.photos.getById(change.photoId);
          if (current && current.order !== order) tx.photos.update(current.id, { order }, current.version, actorId);
        });
        return updated;
      });
      return { ok: true, pet };
    },

    setAvailability(actorId, petId, available, expectedVersion) {
      ownedPet(actorId, petId);
      return db.transact((tx) => {
        const pet = tx.pets.update(petId, { available }, expectedVersion, actorId);
        let closed = 0;
        if (!available) {
          const resolvedAt = now();
          for (const request of tx.requests.get().filter((r) => r.petId === petId && r.status === 'pending')) {
            tx.requests.update(
              request.id,
              { status: 'rejected', closeReason: 'pet_unavailable', resolvedAt, seenByRequester: false },
              request.version,
              'system',
            );
            closed += 1;
          }
        }
        return { pet, closed };
      });
    },
  };
}
