import type { Persistence } from '../data/persistence';

/** Why a favorite could not be added (RN-004, RN-016). */
export type FavoriteRefusal = 'not_found' | 'own_pet';

export type FavoriteResult = { ok: true; liked: boolean } | { ok: false; reason: FavoriteRefusal };

export interface FavoriteService {
  /**
   * «Me gusta» (RF-013): marks the pet as a favorite of the user. Idempotent: at most one favorite
   * per user and pet (INV-15). A user cannot mark their own pet (RN-004, RN-016).
   */
  like(userId: string, petId: string): FavoriteResult;
  /** Removes the favorite; the only delete this feature allows (RF-013). Idempotent. */
  unlike(userId: string, petId: string): FavoriteResult;
  /** Flips the mark and says the resulting state. */
  toggle(userId: string, petId: string): FavoriteResult;
}

export function createFavoriteService(db: Persistence): FavoriteService {
  function set(userId: string, petId: string, wanted: boolean | 'flip'): FavoriteResult {
    return db.transact((tx): FavoriteResult => {
      const pet = tx.pets.getById(petId);
      if (!pet || !tx.users.getById(userId)) return { ok: false, reason: 'not_found' };
      const existing = tx.favorites.get().find((f) => f.userId === userId && f.petId === petId);
      const target = wanted === 'flip' ? !existing : wanted;
      if (target && pet.ownerId === userId) return { ok: false, reason: 'own_pet' };
      if (target && !existing) tx.favorites.create({ userId, petId }, userId);
      if (!target && existing) tx.favorites.delete(existing.id);
      return { ok: true, liked: target };
    });
  }

  return {
    like: (userId, petId) => set(userId, petId, true),
    unlike: (userId, petId) => set(userId, petId, false),
    toggle: (userId, petId) => set(userId, petId, 'flip'),
  };
}
