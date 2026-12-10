import type { Persistence } from '../data/persistence';
import { requesterNoticeIds } from '../domain/notices';

export interface NoticeService {
  /**
   * The owner opens the requests of one pet: its unseen requests count as seen and the indicator
   * drops (RF-015). Does nothing for pets of other users (RN-012) and writes nothing when there is
   * nothing new, so opening the page does not touch the data every time.
   */
  markOwnerSeen(ownerId: string, petId: string): number;
  /**
   * The requester opens «Mis solicitudes»: their resolved requests count as seen (D-30).
   * Pending ones are left alone: there is nothing new in them.
   */
  markRequesterSeen(requesterId: string): number;
}

export function createNoticeService(db: Persistence): NoticeService {
  return {
    markOwnerSeen(ownerId, petId) {
      return db.transact((tx) => {
        if (tx.pets.getById(petId)?.ownerId !== ownerId) return 0;
        const unseen = tx.requests.get().filter((r) => r.petId === petId && !r.seenByOwner);
        for (const request of unseen) {
          tx.requests.update(request.id, { seenByOwner: true }, request.version, ownerId);
        }
        return unseen.length;
      });
    },

    markRequesterSeen(requesterId) {
      return db.transact((tx) => {
        const unseen = requesterNoticeIds(tx.requests.get(), requesterId).map((id) => tx.requests.getById(id)!);
        for (const request of unseen) {
          tx.requests.update(request.id, { seenByRequester: true }, request.version, requesterId);
        }
        return unseen.length;
      });
    },
  };
}
