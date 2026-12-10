import { useCallback, useContext, useSyncExternalStore } from 'react';
import { NO_FILTERS, type ExploreView, type StoredFilters } from '../session';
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

export interface PassedPets {
  passed: ReadonlySet<string>;
  pass: (petId: string) => void;
}

/** The pets passed in this tab (RN-017). */
export function usePassedPets(): PassedPets {
  const store = useContext(SessionContext);
  const passed = useSyncExternalStore(store.subscribe, store.getPassed);
  const pass = useCallback((petId: string) => store.pass(petId), [store]);
  return { passed, pass };
}

export interface LastView {
  view: ExploreView;
  setView: (view: ExploreView) => void;
}

/** The Explore view this tab was last on, kept across reloads; exploration by default. */
export function useLastView(): LastView {
  const store = useContext(SessionContext);
  const view = useSyncExternalStore(store.subscribe, store.getView);
  const setView = useCallback((next: ExploreView) => store.setView(next), [store]);
  return { view, setView };
}
