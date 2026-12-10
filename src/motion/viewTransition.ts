import { flushSync } from 'react-dom';

/** Shared-element names: the pet card and the profile use the same pair (VD-21). */
export const SHARED_PHOTO = 'pet-photo';
export const SHARED_TITLE = 'pet-title';
const PAGE = 'page';

function reducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** True when the browser can animate between two states of the same document and the user allows motion. */
export function canViewTransition(): boolean {
  return typeof document.startViewTransition === 'function' && !reducedMotion();
}

let marked: HTMLElement[] = [];

function clearMarks() {
  for (const el of marked) el.style.viewTransitionName = '';
  marked = [];
}

/**
 * Names the elements of a pet card that the profile will pick up (photo and title). Done at the moment
 * of the press, and only on that one card, because a name must be unique in the page.
 */
export function markSharedElements(photo: HTMLElement | null, title: HTMLElement | null) {
  clearMarks();
  if (!canViewTransition()) return;
  if (photo) photo.style.viewTransitionName = SHARED_PHOTO;
  if (title) title.style.viewTransitionName = SHARED_TITLE;
  marked = [photo, title].filter((el): el is HTMLElement => el !== null);
}

/**
 * Runs a screen change with a view transition when the browser supports it; otherwise just runs it.
 * Only the content area (`<main>`) takes part, so the top bar never moves.
 */
export function runViewTransition(update: () => void) {
  if (!canViewTransition()) {
    clearMarks();
    update();
    return;
  }
  const main = document.getElementById('contenido');
  if (main) main.style.viewTransitionName = PAGE;
  const transition = document.startViewTransition(() => flushSync(update));
  const cleanup = () => {
    if (main) main.style.viewTransitionName = '';
    clearMarks();
  };
  transition.finished.then(cleanup, cleanup);
}
