import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { locationCommitted } from './navigationState';

/**
 * Renders nothing. Tells the navigation memory about every committed location so scroll is saved and
 * restored per history entry. It runs in the commit, so a view transition captures the final position.
 */
export function NavigationTracker() {
  const { key, pathname } = useLocation();
  const type = useNavigationType();
  useLayoutEffect(() => {
    locationCommitted(key, type, pathname);
  }, [key, type, pathname]);
  return null;
}
