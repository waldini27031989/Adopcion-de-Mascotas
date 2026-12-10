import type { AdoptionRequest, Pet } from './types';

export interface OwnerNotices {
  /** Pending requests the owner has not seen, per pet id (RF-015). Pets without any are absent. */
  byPet: ReadonlyMap<string, number>;
  total: number;
}

/**
 * Unseen pending requests on the owner's pets (03 §4.4). Derived from the requests themselves,
 * so it stays in step across tabs and adjusts when a request is resolved or closed before being seen.
 */
export function ownerNotices(pets: readonly Pet[], requests: readonly AdoptionRequest[], ownerId: string): OwnerNotices {
  const mine = new Set(pets.filter((pet) => pet.ownerId === ownerId).map((pet) => pet.id));
  const byPet = new Map<string, number>();
  let total = 0;
  for (const request of requests) {
    if (request.status !== 'pending' || request.seenByOwner || !mine.has(request.petId)) continue;
    byPet.set(request.petId, (byPet.get(request.petId) ?? 0) + 1);
    total += 1;
  }
  return { byPet, total };
}

/**
 * Requests of the user that were resolved (accepted, rejected or closed by the system) and that
 * they have not seen yet (D-30, 03 §4.4).
 */
export function requesterNoticeIds(requests: readonly AdoptionRequest[], requesterId: string): string[] {
  return requests
    .filter((r) => r.requesterId === requesterId && r.status !== 'pending' && !r.seenByRequester)
    .map((r) => r.id);
}
