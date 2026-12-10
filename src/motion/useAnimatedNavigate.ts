import { useCallback } from 'react';
import { useNavigate, type NavigateOptions, type To } from 'react-router-dom';
import { runViewTransition, type NavDirection } from './viewTransition';

export type AnimatedNavigateOptions = NavigateOptions & {
  /** How the change reads to the user; defaults to going forward (replace is a plain fade). */
  direction?: NavDirection;
  /** Id of the element that animates instead of the whole content area. */
  rootId?: string;
};

/**
 * `useNavigate` that animates the screen change (VD-21). Same signature, so a call site only swaps the hook.
 * Scroll (top when going forward, restored when going back) is handled by `NavigationTracker`.
 */
export function useAnimatedNavigate() {
  const navigate = useNavigate();
  return useCallback(
    (to: To, options?: AnimatedNavigateOptions) => {
      const { direction, rootId, ...routerOptions } = options ?? {};
      runViewTransition(() => navigate(to, routerOptions), {
        direction: direction ?? (routerOptions.replace ? 'replace' : 'forward'),
        rootId,
      });
    },
    [navigate],
  );
}
