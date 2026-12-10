// Per-tab session (RN-002, 03 §3.3). Lives in SessionStorage, which browsers keep separate for each tab,
// so no cross-tab sync is needed. It stores only the user id: user data is always read from `adopt.db`.

/** The part of Storage this module needs; tests pass an in-memory object. */
import { LIFE_STAGES, SPECIES, type LifeStage, type Species } from '../domain/types';

export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const SESSION_KEY = 'adopt.session';
export const PASSED_KEY = 'adopt.passed';
export const FILTERS_KEY = 'adopt.filters';
export const VIEW_KEY = 'adopt.view';

/** The three views of Explore. */
export const EXPLORE_VIEWS = ['catalog', 'cards', 'map'] as const;
export type ExploreView = (typeof EXPLORE_VIEWS)[number];
/** View shown when the tab has not chosen one yet: the Cover Flow exploration. */
export const DEFAULT_VIEW: ExploreView = 'cards';

/** Filters of this tab (RF-012, 03 §3.3). `null` means no filter. */
export interface StoredFilters {
  species: Species | null;
  lifeStage: LifeStage | null;
  zoneId: string | null;
}

export const NO_FILTERS: StoredFilters = Object.freeze({ species: null, lifeStage: null, zoneId: null });

/** True when any filter of the tab has a value. */
export function hasStoredFilters(filters: StoredFilters): boolean {
  return filters.species !== null || filters.lifeStage !== null || filters.zoneId !== null;
}

/** Why the tab was sent back to the access screen (shown once as a notice). */
export type SessionNotice = 'user_missing' | null;

export interface SessionStore {
  /** Active user id of this tab, or null. Unreadable stored data counts as no session (RF-001). */
  getUserId(): string | null;
  setUserId(userId: string): void;
  /** Ends the session and empties the tab's "passed" list, filters and last view (03 §3.3). */
  clear(): void;
  /** Filters of this tab; unreadable stored data counts as no filters. Same object until they change. */
  getFilters(): StoredFilters;
  setFilters(filters: StoredFilters): void;
  /** Explore view the tab was last on; `cards` until it picks one, also when the stored value is unreadable. */
  getView(): ExploreView;
  setView(view: ExploreView): void;
  /** Ids of the pets passed in this tab (RN-017). Same object until the list changes. */
  getPassed(): ReadonlySet<string>;
  /** Hides a pet from the exploration for the rest of the tab's session; survives reloads, not a new tab. */
  pass(petId: string): void;
  /** Pet whose profile was opened from the exploration; returned once, so the exploration resumes there. In memory only. */
  takeResumePet(): string | null;
  setResumePet(petId: string): void;
  getNotice(): SessionNotice;
  setNotice(notice: SessionNotice): void;
  subscribe(listener: () => void): () => void;
}

export function createSessionStore(storage: KeyValueStore): SessionStore {
  const listeners = new Set<() => void>();
  let notice: SessionNotice = null;
  let resumePet: string | null = null;
  // Cache keyed by the stored text so `getFilters` returns a stable object (useSyncExternalStore).
  let filtersText: string | null = null;
  let filtersValue: StoredFilters = NO_FILTERS;
  let passedText: string | null = null;
  let passedValue: ReadonlySet<string> = new Set();
  function getPassed(): ReadonlySet<string> {
    const text = storage.getItem(PASSED_KEY);
    if (text !== passedText) {
      passedText = text;
      passedValue = parsePassed(text);
    }
    return passedValue;
  }
  const notify = () => listeners.forEach((listener) => listener());

  return {
    getUserId() {
      const text = storage.getItem(SESSION_KEY);
      if (text === null) return null;
      try {
        const value: unknown = JSON.parse(text);
        const userId = (value as { userId?: unknown } | null)?.userId;
        if (typeof userId === 'string' && userId !== '') return userId;
      } catch {
        // fall through: damaged data
      }
      storage.removeItem(SESSION_KEY); // damaged: drop it and go back to access
      return null;
    },

    setUserId(userId) {
      storage.setItem(SESSION_KEY, JSON.stringify({ userId }));
      notice = null;
      notify();
    },

    clear() {
      storage.removeItem(SESSION_KEY);
      storage.removeItem(PASSED_KEY);
      storage.removeItem(FILTERS_KEY);
      storage.removeItem(VIEW_KEY);
      resumePet = null;
      notify();
    },

    getFilters() {
      const text = storage.getItem(FILTERS_KEY);
      if (text !== filtersText) {
        filtersText = text;
        filtersValue = parseFilters(text);
      }
      return filtersValue;
    },

    setFilters(filters) {
      storage.setItem(FILTERS_KEY, JSON.stringify(filters));
      notify();
    },

    getView() {
      const text = storage.getItem(VIEW_KEY);
      return (EXPLORE_VIEWS as readonly (string | null)[]).includes(text) ? (text as ExploreView) : DEFAULT_VIEW;
    },

    setView(view) {
      if (storage.getItem(VIEW_KEY) === view) return;
      storage.setItem(VIEW_KEY, view);
      notify();
    },

    getPassed,

    pass(petId) {
      const next = [...getPassed(), petId].filter((id, index, all) => all.indexOf(id) === index);
      storage.setItem(PASSED_KEY, JSON.stringify(next));
      notify();
    },

    takeResumePet() {
      const petId = resumePet;
      resumePet = null;
      return petId;
    },

    setResumePet(petId) {
      resumePet = petId;
    },

    getNotice: () => notice,

    setNotice(next) {
      notice = next;
      notify();
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

function parseFilters(text: string | null): StoredFilters {
  if (text === null) return NO_FILTERS;
  try {
    const value = JSON.parse(text) as Record<string, unknown> | null;
    if (value === null || typeof value !== 'object') return NO_FILTERS;
    const species = (SPECIES as readonly unknown[]).includes(value.species) ? (value.species as Species) : null;
    const lifeStage = (LIFE_STAGES as readonly unknown[]).includes(value.lifeStage) ? (value.lifeStage as LifeStage) : null;
    const zoneId = typeof value.zoneId === 'string' && value.zoneId !== '' ? value.zoneId : null;
    return { species, lifeStage, zoneId };
  } catch {
    return NO_FILTERS;
  }
}

function parsePassed(text: string | null): ReadonlySet<string> {
  if (text === null) return new Set();
  try {
    const value: unknown = JSON.parse(text);
    return new Set(Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []);
  } catch {
    return new Set(); // damaged: nothing is hidden
  }
}
