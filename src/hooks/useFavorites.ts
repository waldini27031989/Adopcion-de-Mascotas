import { useMemo } from 'react';
import type { Favorite, Pet, Photo } from '../domain/types';
import { usePersistenceValue } from './persistenceContext';

/** Ids of the pets the user marked, live across tabs (RF-013). */
export function useFavoritePetIds(userId: string): ReadonlySet<string> {
  const favorites = usePersistenceValue((db) => db.favorites.get());
  return useMemo(() => new Set(favorites.filter((f) => f.userId === userId).map((f) => f.petId)), [favorites, userId]);
}

export interface FavoritePet {
  favorite: Favorite;
  pet: Pet;
  cover: Photo | null;
}

/**
 * The user's favorites, newest first, each with its pet and cover. Unavailable pets stay in the
 * list (RN-016, D-13); the caller marks them. Only the user's own favorites are ever returned.
 */
export function useFavorites(userId: string): FavoritePet[] {
  const favorites = usePersistenceValue((db) => db.favorites.get());
  const pets = usePersistenceValue((db) => db.pets.get());
  const photos = usePersistenceValue((db) => db.photos.get());
  return useMemo(() => {
    const result: FavoritePet[] = [];
    favorites.forEach((favorite) => {
      if (favorite.userId !== userId) return;
      const pet = pets.find((p) => p.id === favorite.petId);
      if (!pet) return;
      const cover = photos.filter((photo) => photo.petId === pet.id).sort((a, b) => a.order - b.order)[0] ?? null;
      result.push({ favorite, pet, cover });
    });
    return result.reverse().sort((a, b) => b.favorite.createdAt.localeCompare(a.favorite.createdAt));
  }, [favorites, pets, photos, userId]);
}
