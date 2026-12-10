import type {
  AdoptionRequest,
  ControlFields,
  Favorite,
  Pet,
  Photo,
  User,
} from '../domain/types';
import { newId } from '../lib/id';
import { now } from '../lib/clock';
import { collectionOver, type Clock, type Collection, type CreateInput, type UpdateChanges } from './db/collection';
import {
  DB_KEY,
  PHOTOS_KEY,
  SCHEMA_VERSION,
  parseDb,
  parsePhotos,
  type DbSnapshot,
  type PhotosSnapshot,
} from './db/schema';
import { Store } from './db/store';
import { listenToStorage, type StorageEventSource } from './db/sync';
import { LocalStorageAdapter } from './storage/LocalStorageAdapter';
import type { StorageAdapter, StorageUsage } from './storage/StorageAdapter';

/** Collections of `adopt.db` as seen inside one transaction. */
export interface DbTransaction {
  users: Collection<User>;
  pets: Collection<Pet>;
  requests: Collection<AdoptionRequest>;
  favorites: Collection<Favorite>;
}

export interface PhotosTransaction {
  photos: Collection<Photo>;
}

/** Same operations as a Collection; each call is its own single-step transaction. */
export interface CollectionFacade<T extends ControlFields> {
  get(): readonly T[];
  getById(id: string): T | undefined;
  create(input: CreateInput<T>, actorId: string): T;
  update(id: string, changes: UpdateChanges<T>, expectedVersion: number, actorId: string): T;
  delete(id: string): void;
}

/** Initial content for `reset` (seed data, RF-021/RF-022). */
export interface InitialData {
  users: User[];
  pets: Pet[];
  requests: AdoptionRequest[];
  favorites: Favorite[];
  photos: Photo[];
}

export interface Persistence {
  users: CollectionFacade<User>;
  pets: CollectionFacade<Pet>;
  requests: CollectionFacade<AdoptionRequest>;
  favorites: CollectionFacade<Favorite>;
  photos: CollectionFacade<Photo>;
  /** Multi-step write over `adopt.db`: all changes are written together or none (RNF-029). */
  transact<T>(operation: (tx: DbTransaction) => T): T;
  /** Same for `adopt.photos`. */
  transactPhotos<T>(operation: (tx: PhotosTransaction) => T): T;
  /**
   * One operation over both keys (a pet and its photos). Either both are written or, when the
   * second write fails, the first is put back, so the pair never ends half done (RNF-029, RNF-033).
   */
  transactAll<T>(operation: (tx: DbTransaction & PhotosTransaction) => T): T;
  /** Replaces everything with `data` in one step per key; on failure restores the previous state. */
  reset(data: InitialData): void;
  /** Space taken and available in the browser storage (RNF-013). */
  usage(): StorageUsage;
  /** True when `adopt.db` exists. */
  hasData(): boolean;
  /**
   * Notifies after any change: writes made through this instance and, once `startSync` is on,
   * writes made by other tabs. Same signature for both (02 §6.4).
   */
  subscribe(listener: () => void): () => void;
  /**
   * Installs the single `storage` listener of this instance (RF-020). Safe to call twice: the
   * second call returns the same stop function. Defaults to the browser window.
   */
  startSync(target?: StorageEventSource): () => void;
}

export function createPersistence(
  adapter: StorageAdapter,
  clock: Clock = { now, newId },
): Persistence {
  const dbStore = new Store<DbSnapshot>({
    adapter,
    key: DB_KEY,
    parse: parseDb,
    beforeWrite: (draft) => {
      draft.rev += 1;
    },
  });
  const photosStore = new Store<PhotosSnapshot>({ adapter, key: PHOTOS_KEY, parse: parsePhotos });

  const dbCollection = <T extends ControlFields>(pick: (s: DbSnapshot) => T[]): CollectionFacade<T> => ({
    get: () => pick(dbStore.snapshot()),
    getById: (id) => pick(dbStore.snapshot()).find((item) => item.id === id),
    create: (input, actorId) => dbStore.transact((draft) => collectionOver(pick(draft), clock).create(input, actorId)),
    update: (id, changes, version, actorId) =>
      dbStore.transact((draft) => collectionOver(pick(draft), clock).update(id, changes, version, actorId)),
    delete: (id) => dbStore.transact((draft) => collectionOver(pick(draft), clock).delete(id)),
  });

  const photos: CollectionFacade<Photo> = {
    get: () => photosStore.snapshot().photos,
    getById: (id) => photosStore.snapshot().photos.find((photo) => photo.id === id),
    create: (input, actorId) =>
      photosStore.transact((draft) => collectionOver(draft.photos, clock).create(input, actorId)),
    update: (id, changes, version, actorId) =>
      photosStore.transact((draft) => collectionOver(draft.photos, clock).update(id, changes, version, actorId)),
    delete: (id) => photosStore.transact((draft) => collectionOver(draft.photos, clock).delete(id)),
  };

  let stopSync: (() => void) | null = null;

  return {
    users: dbCollection((s) => s.users),
    pets: dbCollection((s) => s.pets),
    requests: dbCollection((s) => s.requests),
    favorites: dbCollection((s) => s.favorites),
    photos,

    transact: (operation) =>
      dbStore.transact((draft) =>
        operation({
          users: collectionOver(draft.users, clock),
          pets: collectionOver(draft.pets, clock),
          requests: collectionOver(draft.requests, clock),
          favorites: collectionOver(draft.favorites, clock),
        }),
      ),

    transactPhotos: (operation) =>
      photosStore.transact((draft) => operation({ photos: collectionOver(draft.photos, clock) })),

    transactAll(operation) {
      const previousDb = dbStore.readRaw();
      let dbWritten = false;
      try {
        return photosStore.transact((photosDraft) => {
          const result = dbStore.transact((dbDraft) =>
            operation({
              users: collectionOver(dbDraft.users, clock),
              pets: collectionOver(dbDraft.pets, clock),
              requests: collectionOver(dbDraft.requests, clock),
              favorites: collectionOver(dbDraft.favorites, clock),
              photos: collectionOver(photosDraft.photos, clock),
            }),
          );
          dbWritten = true; // the db key is on disk; the photos key is written when this callback returns
          return result;
        });
      } catch (error) {
        // Only the second write (photos) can fail after the first succeeded: put the db key back.
        if (dbWritten) dbStore.restoreRaw(previousDb);
        throw error;
      }
    },

    reset(data) {
      const previousPhotos = photosStore.readRaw();
      const previousDb = dbStore.readRaw();
      let previousRev = 0;
      if (previousDb !== null) {
        try {
          previousRev = parseDb(previousDb).rev;
        } catch {
          previousRev = 0; // unreadable previous data: start the revision count again
        }
      }
      try {
        photosStore.replace({ schemaVersion: SCHEMA_VERSION, photos: data.photos });
        dbStore.replace({
          schemaVersion: SCHEMA_VERSION,
          rev: previousRev, // beforeWrite makes it previousRev + 1 (1 on first write)
          users: data.users,
          pets: data.pets,
          requests: data.requests,
          favorites: data.favorites,
        });
      } catch (error) {
        // Keep "all or nothing": put back whatever was there before.
        photosStore.restoreRaw(previousPhotos);
        dbStore.restoreRaw(previousDb);
        throw error;
      }
    },

    usage: () => adapter.usage(),

    hasData: () => dbStore.readRaw() !== null,

    startSync(target = window) {
      if (stopSync) return stopSync;
      const stopListening = listenToStorage(target, {
        [DB_KEY]: () => dbStore.refresh(),
        [PHOTOS_KEY]: () => photosStore.refresh(),
      });
      stopSync = () => {
        stopListening();
        stopSync = null;
      };
      return stopSync;
    },

    subscribe(listener) {
      const offDb = dbStore.subscribe(listener);
      const offPhotos = photosStore.subscribe(listener);
      return () => {
        offDb();
        offPhotos();
      };
    },
  };
}

/** Application instance on top of LocalStorage. */
export const persistence: Persistence = createPersistence(new LocalStorageAdapter());
