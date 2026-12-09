import type { Pet } from './types';

/**
 * A pet as every card, list and map pin sees it: everything except the owner's contact.
 * Components that render pets accept only this type, so the compiler stops contact data
 * from reaching them (02 §3). `PetWithContact` and the function that picks the right type
 * arrive with the profile screen.
 */
export type PublicPet = Omit<Pet, 'contact'>;
