import { newId } from '../lib/id';
import type { Persistence } from '../data/persistence';
import type { AdoptionRequest } from '../domain/types';
import { validateRequestMessage } from '../domain/validation/request';

/** Why a request was refused. Each reason has its own message in the UI (RN-004, RN-007, RN-011). */
export type RequestRefusal = 'not_found' | 'own_pet' | 'unavailable' | 'already_requested' | 'message_too_long';

export type RequestResult = { ok: true; request: AdoptionRequest } | { ok: false; reason: RequestRefusal };

export interface AdoptionService {
  /**
   * «Quiero adoptar» (RF-014): creates a pending request for `requesterId` on `petId`, with an
   * optional message. The rules run on fresh data inside one transaction, so a pet that another
   * tab just made unavailable, or a request that already exists, is detected (RN-011, RN-022):
   * - not the requester's own pet (RN-004);
   * - the pet is available (RN-011);
   * - no earlier request of this user on this pet, in any state (RN-007).
   * Nothing is written when a rule fails.
   */
  request(requesterId: string, petId: string, message?: string): RequestResult;
}

export function createAdoptionService(db: Persistence): AdoptionService {
  return {
    request(requesterId, petId, message) {
      const checked = validateRequestMessage(message);
      if (!checked.ok) return { ok: false, reason: 'message_too_long' };

      return db.transact((tx): RequestResult => {
        const pet = tx.pets.getById(petId);
        if (!pet || !tx.users.getById(requesterId)) return { ok: false, reason: 'not_found' };
        if (pet.ownerId === requesterId) return { ok: false, reason: 'own_pet' };
        if (!pet.available) return { ok: false, reason: 'unavailable' };
        const existing = tx.requests.get().some((r) => r.petId === petId && r.requesterId === requesterId);
        if (existing) return { ok: false, reason: 'already_requested' };

        const request = tx.requests.create(
          {
            petId,
            requesterId,
            status: 'pending',
            message: checked.value,
            closeReason: null,
            resolvedAt: null,
            seenByOwner: false,
            seenByRequester: true,
          },
          newId(),
          requesterId,
        );
        return { ok: true, request };
      });
    },
  };
}
