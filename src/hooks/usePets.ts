import { useMemo } from 'react';
import type { Pet, Photo } from '../domain/types';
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
