import type { AdoptionRequest, Favorite, Pet, Photo, User } from '../types';
import { SPECIES } from '../types';

export interface IntegrityData {
  users: readonly User[];
  pets: readonly Pet[];
  photos: readonly Photo[];
  requests: readonly AdoptionRequest[];
  favorites: readonly Favorite[];
}

export type InvariantId =
  | 'INV-01'
  | 'INV-02'
  | 'INV-03'
  | 'INV-04'
  | 'INV-05'
  | 'INV-06'
  | 'INV-07'
  | 'INV-08'
  | 'INV-09'
  | 'INV-10'
  | 'INV-12'
  | 'INV-13'
  | 'INV-14'
  | 'INV-15'
  | 'INV-16';

export interface IntegrityViolation {
  invariant: InvariantId;
  detail: string;
}

const hasDuplicates = (values: readonly string[]) => new Set(values).size !== values.length;

/**
 * Checks the cross-record invariants of 03 §6 (RNF-032, RNF-034). Pure: the zone catalog is passed
 * in. INV-11 is not checked: its exception (an owner may re-offer an adopted pet) cannot be
 * told apart from corruption in the stored data. INV-17 is structural and checked when parsing.
 */
export function checkIntegrity(
  data: IntegrityData,
  zoneExists: (zoneId: string) => boolean,
): IntegrityViolation[] {
  const found: IntegrityViolation[] = [];
  const add = (invariant: InvariantId, detail: string) => found.push({ invariant, detail });

  const userIds = new Set(data.users.map((u) => u.id));
  const petById = new Map(data.pets.map((p) => [p.id, p]));

  // INV-01: unique ids per collection.
  for (const [name, items] of Object.entries(data)) {
    if (hasDuplicates(items.map((i: { id: string }) => i.id))) add('INV-01', `repeated id in ${name}`);
  }

  // INV-05: every user has a contact channel; none is shared with another user.
  const contacts: string[] = [];
  for (const user of data.users) {
    if (user.phone === null && user.email === null) add('INV-05', `user ${user.id} has no contact`);
    if (user.phone !== null) contacts.push(`phone:${user.phone.trim()}`);
    if (user.email !== null) contacts.push(`email:${user.email.trim().toLowerCase()}`);
  }
  if (hasDuplicates(contacts)) add('INV-05', 'a contact is repeated across users');

  const photosByPet = new Map<string, Photo[]>();
  for (const photo of data.photos) {
    if (!petById.has(photo.petId)) add('INV-07', `photo ${photo.id} points to a missing pet`);
    photosByPet.set(photo.petId, [...(photosByPet.get(photo.petId) ?? []), photo]);
  }

  for (const pet of data.pets) {
    if (!userIds.has(pet.ownerId)) add('INV-02', `pet ${pet.id} has no owner`);
    if (!(SPECIES as readonly string[]).includes(pet.species)) add('INV-03', `pet ${pet.id} species`);
    if (!zoneExists(pet.zoneId)) add('INV-04', `pet ${pet.id} zone ${pet.zoneId}`);
    const photos = photosByPet.get(pet.id) ?? [];
    if (photos.length === 0) add('INV-06', `pet ${pet.id} has no photo`);
    if (hasDuplicates(photos.map((p) => String(p.order)))) add('INV-06', `pet ${pet.id} repeats photo order`);
  }

  const pairs = new Set<string>();
  const acceptedByPet = new Map<string, number>();
  for (const req of data.requests) {
    const pet = petById.get(req.petId);
    if (!pet || !userIds.has(req.requesterId)) {
      add('INV-16', `request ${req.id} has a dangling reference`);
      continue;
    }
    const pair = `${req.requesterId}|${req.petId}`;
    if (pairs.has(pair)) add('INV-08', `more than one request for ${pair}`);
    pairs.add(pair);
    if (req.requesterId === pet.ownerId) add('INV-09', `request ${req.id} is for the requester's own pet`);
    if (req.status === 'accepted') acceptedByPet.set(pet.id, (acceptedByPet.get(pet.id) ?? 0) + 1);
    if (req.status === 'pending' && !pet.available) add('INV-12', `pending request ${req.id} on unavailable pet`);
    if (req.closeReason !== null && req.status !== 'rejected') add('INV-13', `request ${req.id} closeReason`);
    if (req.status === 'rejected' && req.updatedBy === 'system' && req.closeReason === null) {
      add('INV-13', `request ${req.id} closed by system without closeReason`);
    }
    if ((req.resolvedAt === null) !== (req.status === 'pending')) add('INV-14', `request ${req.id} resolvedAt`);
  }
  for (const [petId, count] of acceptedByPet) {
    if (count > 1) add('INV-10', `pet ${petId} has ${count} accepted requests`);
  }

  const favoritePairs = new Set<string>();
  for (const fav of data.favorites) {
    const pet = petById.get(fav.petId);
    if (!pet || !userIds.has(fav.userId)) {
      add('INV-16', `favorite ${fav.id} has a dangling reference`);
      continue;
    }
    const pair = `${fav.userId}|${fav.petId}`;
    if (favoritePairs.has(pair)) add('INV-15', `repeated favorite ${pair}`);
    favoritePairs.add(pair);
    if (fav.userId === pet.ownerId) add('INV-15', `favorite ${fav.id} on own pet`);
  }

  return found;
}
