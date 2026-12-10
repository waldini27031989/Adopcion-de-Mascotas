import type { AdoptionRequest, Pet, PetContact } from './types';

/**
 * A pet as every card, list and map pin sees it: everything except the owner's contact.
 * Components that render pets accept only this type, so the compiler stops contact data
 * from reaching them (02 §3). `viewPetFor` picks between this and `PetWithContact`.
 */
export type PublicPet = Omit<Pet, 'contact'>;

/** Drops the contact so the pet can go to cards and lists (02 §3). */
export function toPublicPet(pet: PublicPet & { contact?: PetContact }): PublicPet {
  const { contact: _contact, ...publicPet } = pet;
  void _contact;
  return publicPet;
}

/** A pet with its contact. Only `ContactCard` may receive it (02 §9). */
export type PetWithContact = PublicPet & { contact: PetContact };

/**
 * What a viewer gets for one pet: the contact only when they own it or have an accepted request
 * (RN-006, RNF-001). `access` says why, so the screen can show the right contact state.
 */
export type PetView =
  | { access: 'owner' | 'granted'; pet: PetWithContact }
  | { access: 'locked'; pet: PublicPet };

/**
 * The single place that decides whether a viewer may see a pet's contact (02 §9).
 * `requests` may contain requests of other users or pets; only the viewer's own on this pet count.
 */
export function viewPetFor(pet: Pet, viewerId: string, requests: readonly AdoptionRequest[]): PetView {
  if (pet.ownerId === viewerId) return { access: 'owner', pet };
  const accepted = requests.some(
    (request) => request.petId === pet.id && request.requesterId === viewerId && request.status === 'accepted',
  );
  return accepted ? { access: 'granted', pet } : { access: 'locked', pet: toPublicPet(pet) };
}
