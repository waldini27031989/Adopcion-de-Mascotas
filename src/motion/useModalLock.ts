import { useEffect } from 'react';

let locks = 0;
let saved: { overflow: string; paddingRight: string; overscroll: string } | null = null;

function lock(app: HTMLElement) {
  if (locks++ > 0) return;
  const root = document.documentElement;
  saved = { overflow: root.style.overflow, paddingRight: root.style.paddingRight, overscroll: root.style.overscrollBehavior };
  // Hiding the scrollbar widens the page; the same width is added as padding so nothing shifts.
  const bar = window.innerWidth - root.clientWidth;
  if (bar > 0) root.style.paddingRight = `${bar}px`;
  root.style.overflow = 'hidden';
  // A pulled-down sheet must not trigger the browser's pull-to-refresh or chain into the page.
  root.style.overscrollBehavior = 'none';
  app.inert = true;
}

function unlock(app: HTMLElement) {
  if (--locks > 0) return;
  const root = document.documentElement;
  root.style.overflow = saved?.overflow ?? '';
  root.style.paddingRight = saved?.paddingRight ?? '';
  root.style.overscrollBehavior = saved?.overscroll ?? '';
  saved = null;
  app.inert = false;
}

/**
 * While a modal is open the page behind neither scrolls nor takes focus or clicks (`inert`), so the
 * background cannot compete with the dialog for the keyboard, the wheel or a screen reader (VD-22).
 * It is undone before the dialog hands focus back to what opened it.
 */
export function useModalLock() {
  useEffect(() => {
    const app = document.getElementById('root');
    if (!app) return;
    lock(app);
    return () => unlock(app);
  }, []);
}
