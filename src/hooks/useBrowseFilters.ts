import { useCallback, useContext, useSyncExternalStore } from 'react';
import { NO_FILTERS, type StoredFilters } from '../session';
import { SessionContext } from './sessionContext';

export interface BrowseFilters {
  filters: StoredFilters;
  setFilters: (filters: StoredFilters) => void;
  clear: () => void;
}

/** The filters of this tab, shared by the three views and kept across reloads (RF-012). */
export function useBrowseFilters(): BrowseFilters {
  const store = useContext(SessionContext);
  const filters = useSyncExternalStore(store.subscribe, store.getFilters);
  const setFilters = useCallback((next: StoredFilters) => store.setFilters(next), [store]);
  const clear = useCallback(() => store.setFilters(NO_FILTERS), [store]);
  return { filters, setFilters, clear };
}
