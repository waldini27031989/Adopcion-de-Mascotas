import { useMemo } from 'react';
import { ownerNotices, type OwnerNotices } from '../domain/notices';
import type { AdoptionRequest, Pet, User } from '../domain/types';
import { usePersistenceValue } from './persistenceContext';

/** Unseen pending requests on the user's pets, live across tabs (RF-015, RF-020). */
export function useOwnerNotices(ownerId: string): OwnerNotices {
  const pets = usePersistenceValue((db) => db.pets.get());
  const requests = usePersistenceValue((db) => db.requests.get());
  return useMemo(() => ownerNotices(pets, requests, ownerId), [pets, requests, ownerId]);
}

export interface ReceivedRequest {
  request: AdoptionRequest;
  /** The requester as they are now (name and contact are always read from their profile, RF-014). */
  requester: User | null;
}

export interface ReceivedRequests {
  pet: Pet;
  /** Newest first, every state: closed ones stay visible (D-22). */
  items: ReceivedRequest[];
}

/** Requests received on one pet of the owner; null when the pet does not exist or is not theirs (RN-012). */
export function useReceivedRequests(petId: string | undefined, ownerId: string): ReceivedRequests | null {
  const pet = usePersistenceValue((db) => (petId ? db.pets.getById(petId) : undefined));
  const requests = usePersistenceValue((db) => db.requests.get());
  const users = usePersistenceValue((db) => db.users.get());
  return useMemo(() => {
    if (!pet || pet.ownerId !== ownerId) return null;
    // Newest first; requests created in the same millisecond keep the later-stored one first.
    const items = requests
      .map((request, index) => ({ request, index }))
      .filter(({ request }) => request.petId === pet.id)
      .sort((a, b) => b.request.createdAt.localeCompare(a.request.createdAt) || b.index - a.index)
      .map(({ request }) => request)
      .map((request) => ({ request, requester: users.find((u) => u.id === request.requesterId) ?? null }));
    return { pet, items };
  }, [pet, requests, users, ownerId]);
}
