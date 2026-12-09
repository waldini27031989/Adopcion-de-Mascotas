// Per-tab session (RN-002, 03 §3.3). Lives in SessionStorage, which browsers keep separate for each tab,
// so no cross-tab sync is needed. It stores only the user id: user data is always read from `adopt.db`.

/** The part of Storage this module needs; tests pass an in-memory object. */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export const SESSION_KEY = 'adopt.session';
export const PASSED_KEY = 'adopt.passed';
export const FILTERS_KEY = 'adopt.filters';

/** Why the tab was sent back to the access screen (shown once as a notice). */
export type SessionNotice = 'user_missing' | null;

export interface SessionStore {
  /** Active user id of this tab, or null. Unreadable stored data counts as no session (RF-001). */
  getUserId(): string | null;
  setUserId(userId: string): void;
  /** Ends the session and empties the tab's "passed" list and filters (03 §3.3). */
  clear(): void;
  getNotice(): SessionNotice;
  setNotice(notice: SessionNotice): void;
  subscribe(listener: () => void): () => void;
}

export function createSessionStore(storage: KeyValueStore): SessionStore {
  const listeners = new Set<() => void>();
  let notice: SessionNotice = null;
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
      notify();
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
