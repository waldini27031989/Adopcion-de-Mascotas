import { useCallback, useSyncExternalStore } from 'react';

/**
 * Live result of a CSS media query. Where `matchMedia` does not exist (tests, old engines) it answers
 * `fallback`, so the desktop layout is what renders there.
 */
export function useMediaQuery(query: string, fallback = false): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      if (typeof window.matchMedia !== 'function') return () => {};
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    [query],
  );
  const read = useCallback(() => (typeof window.matchMedia === 'function' ? window.matchMedia(query).matches : fallback), [query, fallback]);
  return useSyncExternalStore(subscribe, read, () => fallback);
}

/** Phones and small tablets in portrait: below Tailwind's `md` breakpoint (04 §7). */
export const NARROW_QUERY = '(max-width: 767.98px)';
export const useIsNarrow = () => useMediaQuery(NARROW_QUERY);
