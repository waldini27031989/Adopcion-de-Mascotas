import { useMemo } from 'react';
import type { AdoptionRequest, Pet, Photo } from '../domain/types';
import { viewPetFor, type PetView } from '../domain/views';
import { usePersistenceValue } from './persistenceContext';

export interface OwnedPet {
  pet: Pet;
  /** The photo with order 0, if any. */
  cover: Photo | null;
  pendingCount: number;
}

/** Photos of one pet, cover first. */
function photosOf(all: readonly Photo[], petId: string): Photo[] {
  return all.filter((photo) => photo.petId === petId).sort((a, b) => a.order - b.order);
}

/** The pets of a user, newest first, with cover and pending requests; live across tabs (RF-007, RF-020). */
export function useMyPets(ownerId: string): OwnedPet[] {
  const pets = usePersistenceValue((db) => db.pets.get());
  const photos = usePersistenceValue((db) => db.photos.get());
  const requests = usePersistenceValue((db) => db.requests.get());
  return useMemo(
    () =>
      pets
        .filter((pet) => pet.ownerId === ownerId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .map((pet) => ({
          pet,
          cover: photosOf(photos, pet.id)[0] ?? null,
          pendingCount: requests.filter((r) => r.petId === pet.id && r.status === 'pending').length,
        })),
    [pets, photos, requests, ownerId],
  );
}

export interface PetWithPhotos {
  pet: Pet;
  photos: Photo[];
}

/** One pet with its photos in order, or null when it does not exist. Live across tabs. */
export function usePetWithPhotos(petId: string | undefined): PetWithPhotos | null {
  const pet = usePersistenceValue((db) => (petId ? db.pets.getById(petId) : undefined));
  const photos = usePersistenceValue((db) => db.photos.get());
  return useMemo(() => (pet ? { pet, photos: photosOf(photos, pet.id) } : null), [pet, photos]);
}

/** Every pet in the store, live across tabs. Callers filter and derive in `useMemo`. */
export function useAllPets(): readonly Pet[] {
  return usePersistenceValue((db) => db.pets.get());
}

/** Cover photo (order 0) per pet id, live across tabs. */
export function useCoverPhotos(): ReadonlyMap<string, Photo> {
  const photos = usePersistenceValue((db) => db.photos.get());
  return useMemo(() => {
    const covers = new Map<string, Photo>();
    for (const photo of photos) {
      const current = covers.get(photo.petId);
      if (!current || photo.order < current.order) covers.set(photo.petId, photo);
    }
    return covers;
  }, [photos]);
}

/** Number of photos per pet id, live across tabs. Pets without photos are absent. */
export function usePhotoCounts(): ReadonlyMap<string, number> {
  const photos = usePersistenceValue((db) => db.photos.get());
  return useMemo(() => {
    const counts = new Map<string, number>();
    for (const photo of photos) counts.set(photo.petId, (counts.get(photo.petId) ?? 0) + 1);
    return counts;
  }, [photos]);
}

export interface PetDetail {
  /** The pet as this viewer may see it: the contact is only present when they may see it (RN-006). */
  view: PetView;
  photos: Photo[];
  ownerName: string;
  /** The viewer's own request on this pet, if any. */
  myRequest: AdoptionRequest | null;
}

/** One pet for a viewer, with photos, owner name and the viewer's request; null if it does not exist. Live. */
export function usePetDetail(petId: string | undefined, viewerId: string): PetDetail | null {
  const pet = usePersistenceValue((db) => (petId ? db.pets.getById(petId) : undefined));
  const photos = usePersistenceValue((db) => db.photos.get());
  const requests = usePersistenceValue((db) => db.requests.get());
  const owner = usePersistenceValue((db) => (pet ? db.users.getById(pet.ownerId) : undefined));
  return useMemo(() => {
    if (!pet) return null;
    const mine = requests.filter((request) => request.petId === pet.id && request.requesterId === viewerId);
    return {
      view: viewPetFor(pet, viewerId, mine),
      photos: photosOf(photos, pet.id),
      ownerName: owner?.name ?? pet.contact.name,
      myRequest: mine[0] ?? null,
    };
  }, [pet, photos, requests, owner, viewerId]);
}
