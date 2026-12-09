import { DomainError } from '../domain/errors';
import { checkIntegrity } from '../domain/validation/integrity';
import type { InitialData, Persistence } from './persistence';
import { getSeedData } from './seed';
import { zoneExists } from './zones';

/** Result of looking at the stored data when the app opens (03 §7). */
export type BootStatus = 'empty' | 'valid' | 'corrupt';

/**
 * Classifies stored data without changing it. `empty`: no `adopt.db`. `corrupt`: unreadable JSON,
 * wrong structure or unknown schemaVersion, a missing or broken `adopt.photos`, or a broken
 * invariant. Otherwise `valid`.
 */
export function inspectStorage(db: Persistence, hasZone: (id: string) => boolean = zoneExists): BootStatus {
  if (!db.hasData()) return 'empty';
  try {
    const data: InitialData = {
      users: [...db.users.get()],
      pets: [...db.pets.get()],
      requests: [...db.requests.get()],
      favorites: [...db.favorites.get()],
      photos: [...db.photos.get()],
    };
    return checkIntegrity(data, hasZone).length === 0 ? 'valid' : 'corrupt';
  } catch (error) {
    if (error instanceof DomainError && error.code === 'corrupt_data') return 'corrupt';
    throw error;
  }
}

/**
 * App startup (RF-021, 02 §6.5). Seeds only when nothing is stored (RN-020); saved data is never
 * overwritten, and corrupt data is left untouched so the user can choose to restore (RF-022).
 * Returns what was found: after `empty` the demo data has just been loaded.
 */
export function bootstrap(
  db: Persistence,
  seed: () => InitialData = getSeedData,
  hasZone: (id: string) => boolean = zoneExists,
): BootStatus {
  const status = inspectStorage(db, hasZone);
  if (status === 'empty') db.reset(seed());
  return status;
}
