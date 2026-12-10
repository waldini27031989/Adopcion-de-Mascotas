import type { DbTransaction, Persistence } from '../data/persistence';
import type { AdoptionRequest } from '../domain/types';
import { now } from '../lib/clock';
import { validateRequestMessage } from '../domain/validation/request';

/** Why a request was refused. Each reason has its own message in the UI (RN-004, RN-007, RN-011). */
export type RequestRefusal = 'not_found' | 'own_pet' | 'unavailable' | 'already_requested' | 'message_too_long';

export type RequestResult = { ok: true; request: AdoptionRequest } | { ok: false; reason: RequestRefusal };

/** Why a resolution was refused. `already_resolved` is the stale-state case of RN-022. */
export type ResolveRefusal = 'not_found' | 'not_owner' | 'already_resolved';

export type ResolveResult =
  | { ok: true; request: AdoptionRequest; /** Other pending requests closed by an acceptance (RN-009). */ closed: number }
  | { ok: false; reason: ResolveRefusal };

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
  /**
   * «Dar en adopción» (RF-017): the owner accepts a pending request. In one transaction the request
   * becomes accepted, the pet unavailable and every other pending request of the pet is closed as
   * rejected with reason «pet adopted» (RN-009, RF-018). Final states never change (RN-008).
   * The state is read inside the transaction, so a request another session already resolved is
   * refused with `already_resolved` (RN-022).
   */
  accept(ownerId: string, requestId: string): ResolveResult;
  /** «Rechazar» (RF-017): the owner rejects a pending request; the pet stays available (D-20). */
  reject(ownerId: string, requestId: string): ResolveResult;
}

export function createAdoptionService(db: Persistence): AdoptionService {
  /** Loads a pending request of the owner's pet inside a transaction, or says why not (RN-012, RN-022). */
  function pendingOf(tx: DbTransaction, ownerId: string, requestId: string) {
    const request = tx.requests.getById(requestId);
    const pet = request ? tx.pets.getById(request.petId) : undefined;
    if (!request || !pet) return { ok: false as const, refusal: 'not_found' as const };
    if (pet.ownerId !== ownerId) return { ok: false as const, refusal: 'not_owner' as const };
    if (request.status !== 'pending') return { ok: false as const, refusal: 'already_resolved' as const };
    return { ok: true as const, request, pet };
  }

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
          requesterId,
        );
        return { ok: true, request };
      });
    },

    accept(ownerId, requestId) {
      return db.transact((tx): ResolveResult => {
        const found = pendingOf(tx, ownerId, requestId);
        if (!found.ok) return { ok: false, reason: found.refusal };
        const { request, pet } = found;
        const resolvedAt = now();
        const accepted = tx.requests.update(
          request.id,
          { status: 'accepted', resolvedAt, seenByRequester: false },
          request.version,
          ownerId,
        );
        tx.pets.update(pet.id, { available: false }, pet.version, ownerId);
        let closed = 0;
        for (const other of tx.requests.get().filter((r) => r.petId === pet.id && r.status === 'pending')) {
          tx.requests.update(
            other.id,
            { status: 'rejected', closeReason: 'pet_adopted', resolvedAt, seenByRequester: false },
            other.version,
            'system',
          );
          closed += 1;
        }
        return { ok: true, request: accepted, closed };
      });
    },

    reject(ownerId, requestId) {
      return db.transact((tx): ResolveResult => {
        const found = pendingOf(tx, ownerId, requestId);
        if (!found.ok) return { ok: false, reason: found.refusal };
        const { request } = found;
        const rejected = tx.requests.update(
          request.id,
          { status: 'rejected', resolvedAt: now(), seenByRequester: false },
          request.version,
          ownerId,
        );
        return { ok: true, request: rejected, closed: 0 };
      });
    },
  };
}
