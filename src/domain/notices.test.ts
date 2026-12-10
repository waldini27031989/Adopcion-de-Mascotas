import { describe, expect, it } from 'vitest';
import { ownerNotices, requesterNoticeIds } from './notices';
import type { AdoptionRequest, Pet } from './types';

const pet = (id: string, ownerId: string) => ({ id, ownerId }) as Pet;
const req = (petId: string, status: AdoptionRequest['status'], seenByOwner: boolean) =>
  ({ petId, status, seenByOwner }) as AdoptionRequest;

describe('ownerNotices (RF-015)', () => {
  const pets = [pet('a', 'me'), pet('b', 'me'), pet('c', 'other')];

  it('counts only unseen pending requests on the owner\'s pets, per pet', () => {
    const notices = ownerNotices(
      pets,
      [req('a', 'pending', false), req('a', 'pending', false), req('b', 'pending', false), req('c', 'pending', false)],
      'me',
    );
    expect(notices.total).toBe(3);
    expect(notices.byPet.get('a')).toBe(2);
    expect(notices.byPet.get('b')).toBe(1);
    expect(notices.byPet.has('c')).toBe(false);
  });

  it('ignores seen requests and requests resolved or closed before being seen', () => {
    const notices = ownerNotices(
      pets,
      [req('a', 'pending', true), req('a', 'rejected', false), req('b', 'accepted', false)],
      'me',
    );
    expect(notices.total).toBe(0);
  });
});

describe('requesterNoticeIds (D-30)', () => {
  const mine = (id: string, status: AdoptionRequest['status'], seenByRequester: boolean, requesterId = 'me') =>
    ({ id, status, seenByRequester, requesterId }) as AdoptionRequest;

  it('lists the user\'s resolved requests not yet seen', () => {
    const ids = requesterNoticeIds(
      [
        mine('a', 'accepted', false),
        mine('b', 'rejected', false),
        mine('c', 'pending', false),
        mine('d', 'accepted', true),
        mine('e', 'accepted', false, 'other'),
      ],
      'me',
    );
    expect(ids).toEqual(['a', 'b']);
  });
});
