import { useMemo } from 'react';
import { ownerNotices, requesterNoticeIds, type OwnerNotices } from '../domain/notices';
import type { AdoptionRequest, Pet, Photo, User } from '../domain/types';
import { viewPetFor, type PetView } from '../domain/views';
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

/** Ids of the user's resolved requests they have not seen, live across tabs (D-30). */
export function useRequesterNoticeIds(requesterId: string): string[] {
  const requests = usePersistenceValue((db) => db.requests.get());
  return useMemo(() => requesterNoticeIds(requests, requesterId), [requests, requesterId]);
}

export interface MyRequest {
  request: AdoptionRequest;
  /** The pet as this user may see it: the contact comes only with an accepted request (RN-006). */
  view: PetView;
  cover: Photo | null;
  ownerName: string;
}

/** The user's own requests, newest first, each with its pet; live across tabs (RF-019, RF-020). */
export function useMyRequests(requesterId: string): MyRequest[] {
  const requests = usePersistenceValue((db) => db.requests.get());
  const pets = usePersistenceValue((db) => db.pets.get());
  const photos = usePersistenceValue((db) => db.photos.get());
  const users = usePersistenceValue((db) => db.users.get());
  return useMemo(() => {
    const result: MyRequest[] = [];
    requests.forEach((request) => {
      if (request.requesterId !== requesterId) return;
      const pet = pets.find((p) => p.id === request.petId);
      if (!pet) return;
      const cover = photos.filter((photo) => photo.petId === pet.id).sort((a, b) => a.order - b.order)[0] ?? null;
      result.push({
        request,
        view: viewPetFor(pet, requesterId, [request]),
        cover,
        ownerName: users.find((u) => u.id === pet.ownerId)?.name ?? pet.contact.name,
      });
    });
    return result.reverse().sort((a, b) => b.request.createdAt.localeCompare(a.request.createdAt));
  }, [requests, pets, photos, users, requesterId]);
}

/** Ids of the pets the user already asked to adopt, in any state; live across tabs (RN-007, D-31). */
export function useRequestedPetIds(requesterId: string): ReadonlySet<string> {
  const requests = usePersistenceValue((db) => db.requests.get());
  return useMemo(() => new Set(requests.filter((r) => r.requesterId === requesterId).map((r) => r.petId)), [requests, requesterId]);
}
