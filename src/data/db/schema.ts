import { DomainError } from '../../domain/errors';
import type { AdoptionRequest, Favorite, Pet, Photo, User } from '../../domain/types';

export const DB_KEY = 'adopt.db';
export const PHOTOS_KEY = 'adopt.photos';
export const SCHEMA_VERSION = 1;

/** Shape of `adopt.db` (03 §3.1). */
export interface DbSnapshot {
  schemaVersion: number;
  /** Global revision: +1 on every write; detects interleaved writes (not the record `version`). */
  rev: number;
  users: User[];
  pets: Pet[];
  requests: AdoptionRequest[];
  favorites: Favorite[];
}

/** Shape of `adopt.photos` (03 §3.2). */
export interface PhotosSnapshot {
  schemaVersion: number;
  photos: Photo[];
}

const corrupt = (detail: string) => new DomainError('corrupt_data', `corrupt data: ${detail}`);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseJson(text: string): Record<string, unknown> {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw corrupt('unreadable JSON');
  }
  if (!isRecord(value)) throw corrupt('not an object');
  if (value.schemaVersion !== SCHEMA_VERSION) throw corrupt('unknown schemaVersion');
  return value;
}

/** Checks the five control fields (INV-17) and id uniqueness inside the collection (INV-01). */
function checkCollection(name: string, value: unknown): void {
  if (!Array.isArray(value)) throw corrupt(`${name} is not an array`);
  const ids = new Set<string>();
  for (const item of value) {
    if (
      !isRecord(item) ||
      typeof item.id !== 'string' ||
      !Number.isInteger(item.version) ||
      (item.version as number) < 1 ||
      typeof item.createdAt !== 'string' ||
      typeof item.updatedAt !== 'string' ||
      typeof item.updatedBy !== 'string'
    ) {
      throw corrupt(`${name} has a record without valid control fields`);
    }
    if (ids.has(item.id)) throw corrupt(`${name} has a repeated id`);
    ids.add(item.id);
  }
}

/** Structural validation only; cross-record invariants are checked at startup (IMP-05). */
export function parseDb(text: string): DbSnapshot {
  const value = parseJson(text);
  if (!Number.isInteger(value.rev) || (value.rev as number) < 1) throw corrupt('invalid rev');
  for (const name of ['users', 'pets', 'requests', 'favorites']) checkCollection(name, value[name]);
  return value as unknown as DbSnapshot;
}

export function parsePhotos(text: string): PhotosSnapshot {
  const value = parseJson(text);
  checkCollection('photos', value.photos);
  return value as unknown as PhotosSnapshot;
}
