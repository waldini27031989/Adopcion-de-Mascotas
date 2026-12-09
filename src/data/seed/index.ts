import type { AdoptionRequest, Favorite, Pet, Photo, User } from '../../domain/types';
import type { InitialData } from '../persistence';
import favorites from './favorites.json';
import pets from './pets.json';
import photos from './photos.json';
import requests from './requests.json';
import users from './users.json';

/**
 * Demo data (RF-021, 03 §9). Returns a fresh copy on every call so callers can never alter the
 * bundled seed. JSON enum values are plain strings, hence the casts through unknown.
 */
export function getSeedData(): InitialData {
  return structuredClone({
    users: users as unknown as User[],
    pets: pets as unknown as Pet[],
    photos: photos as unknown as Photo[],
    requests: requests as unknown as AdoptionRequest[],
    favorites: favorites as unknown as Favorite[],
  });
}
