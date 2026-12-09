import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import { persistence as appPersistence, type Persistence } from '../data/persistence';

const PersistenceContext = createContext<Persistence>(appPersistence);

/** Supplies another persistence instance (tests, or two simulated tabs). Defaults to the app one. */
export function PersistenceProvider({ value, children }: { value: Persistence; children: ReactNode }) {
  return <PersistenceContext.Provider value={value}>{children}</PersistenceContext.Provider>;
}

export function usePersistence(): Persistence {
  return useContext(PersistenceContext);
}

/**
 * Reads data through the persistence facade and re-renders on any change, local or from another
 * tab (RF-020). `select` must return the stored arrays/objects as they are (they are stable between
 * changes); deriving a new array on every call would re-render in a loop, so derive in `useMemo`.
 * Damaged data makes the read throw DomainError('corrupt_data'), caught by the app's error boundary.
 */
export function usePersistenceValue<T>(select: (db: Persistence) => T): T {
  const db = usePersistence();
  return useSyncExternalStore(db.subscribe, () => select(db));
}
