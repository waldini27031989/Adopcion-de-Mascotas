import { useCallback } from 'react';
import { useNavigate, type NavigateOptions, type To } from 'react-router-dom';
import { runViewTransition } from './viewTransition';

/**
 * `useNavigate` that animates the screen change (VD-21). Same signature, so a call site only swaps the hook.
 * Going forward to another page also returns to the top, so the arriving screen is seen from its start.
 */
export function useAnimatedNavigate() {
  const navigate = useNavigate();
  return useCallback(
    (to: To, options?: NavigateOptions) => {
      runViewTransition(() => {
        navigate(to, options);
        if (!options?.replace) window.scrollTo(0, 0);
      });
    },
    [navigate],
  );
}
