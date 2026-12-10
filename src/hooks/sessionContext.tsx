import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { User } from '../domain/types';
import { session as appSession, type SessionNotice, type SessionStore } from '../session';
import { usePersistenceValue } from './persistenceContext';

export const SessionContext = createContext<SessionStore>(appSession);

/** Supplies another session store (tests). Defaults to the current tab's. */
export function SessionProvider({ value, children }: { value: SessionStore; children: ReactNode }) {
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export interface SessionState {
  /** Id kept in this tab's session, even if the user no longer exists. */
  userId: string | null;
  /** The user of that id, read from the stored data; null when there is no session or the user is gone. */
  user: User | null;
  notice: SessionNotice;
}

/** The tab's session plus its live user data (RN-002, RNF-003). */
export function useSession(): SessionState {
  const store = useContext(SessionContext);
  const userId = useSyncExternalStore(store.subscribe, store.getUserId);
  const notice = useSyncExternalStore(store.subscribe, store.getNotice);
  const user = usePersistenceValue((db) => (userId === null ? null : (db.users.getById(userId) ?? null)));
  return { userId, user, notice };
}
