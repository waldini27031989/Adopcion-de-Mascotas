import { describe, expect, it } from 'vitest';
import type { AdoptionRequest, Pet, RequestStatus } from './types';
import { toPublicPet, viewPetFor } from './views';

const pet = {
  id: 'p1',
  ownerId: 'owner',
  name: 'Luna',
  contact: { name: 'Ana', phone: '70000000', email: null },
} as Pet;

function request(over: Partial<AdoptionRequest> & { status: RequestStatus }): AdoptionRequest {
  return { id: 'r', petId: 'p1', requesterId: 'viewer', ...over } as AdoptionRequest;
}

describe('viewPetFor (RN-006, RNF-001)', () => {
  it('gives the owner their own contact', () => {
    const view = viewPetFor(pet, 'owner', []);
    expect(view.access).toBe('owner');
    expect(view.pet).toHaveProperty('contact');
  });

  it('gives the contact to a requester whose request was accepted', () => {
    const view = viewPetFor(pet, 'viewer', [request({ status: 'accepted' })]);
    expect(view.access).toBe('granted');
    expect(view.pet).toHaveProperty('contact');
  });

  it.each(['pending', 'rejected'] as const)('locks the contact for a %s request', (status) => {
    const view = viewPetFor(pet, 'viewer', [request({ status })]);
    expect(view.access).toBe('locked');
    expect(view.pet).not.toHaveProperty('contact');
  });

  it('locks the contact when the viewer has no request', () => {
    const view = viewPetFor(pet, 'viewer', []);
    expect(view.access).toBe('locked');
    expect(view.pet).toEqual(toPublicPet(pet));
  });

  it('ignores accepted requests of other users or other pets', () => {
    const others = [request({ status: 'accepted', requesterId: 'someone' }), request({ status: 'accepted', petId: 'p2' })];
    expect(viewPetFor(pet, 'viewer', others).access).toBe('locked');
  });
});
