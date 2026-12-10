import { flushSync } from 'react-dom';
import { currentProfilePetId, rememberScroll } from './navigationState';

/** Shared-element names: the pet card and the profile use the same pair (VD-21). */
export const SHARED_PHOTO = 'pet-photo';
export const SHARED_TITLE = 'pet-title';
const PAGE = 'page';
/** Id of the area that moves when only the view of a screen changes (the screen frame stays still). */
export const LATERAL_ROOT = 'vista';

/**
 * How the screen change is read by the user (VD-22). The CSS picks the animation from `html[data-nav]`:
 * going deeper slides in, going back slides out the other way, a section switch rises, a view switch of
 * the same screen slides sideways, and a replace is a plain fade.
 */
export type NavDirection = 'forward' | 'back' | 'section' | 'replace' | 'lateral-next' | 'lateral-prev';

export interface TransitionOptions {
  direction?: NavDirection;
  /** Id of the element that takes part as `page`; defaults to the whole content area. */
  rootId?: string;
}

function reducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** True when the browser can animate between two states of the same document and the user allows motion. */
export function canViewTransition(): boolean {
  return typeof document.startViewTransition === 'function' && !reducedMotion();
}

let marked: HTMLElement[] = [];
let namedRoot: HTMLElement | null = null;
let active: ViewTransition | null = null;

function clearMarks() {
  for (const el of marked) el.style.viewTransitionName = '';
  marked = [];
}

function clearRoot() {
  if (namedRoot) namedRoot.style.viewTransitionName = '';
  namedRoot = null;
}

/**
 * Names the elements that the next screen will pick up (a pet card's photo and title, or the card
 * the user comes back to). A name must be unique in the page, so earlier marks are always cleared first.
 */
export function markSharedElements(photo: HTMLElement | null, title: HTMLElement | null) {
  clearMarks();
  if (!canViewTransition()) return;
  if (photo) photo.style.viewTransitionName = SHARED_PHOTO;
  if (title) title.style.viewTransitionName = SHARED_TITLE;
  marked = [photo, title].filter((el): el is HTMLElement => el !== null);
}

const noop = () => {};

/**
 * Names the photo and title of the card of a pet, when it is on screen. Used to give the profile
 * something to travel back to (or to come from). Without the card the change is a plain fade.
 */
export function markCardOf(petId: string) {
  if (!canViewTransition()) return;
  const card = document.querySelector<HTMLElement>(`#contenido [data-pet-id="${CSS.escape(petId)}"]`);
  const photo = card?.querySelector<HTMLElement>('[data-card-photo]') ?? null;
  if (!photo) return;
  const rect = photo.getBoundingClientRect();
  if (rect.bottom <= 0 || rect.top >= window.innerHeight || rect.right <= 0 || rect.left >= window.innerWidth) return;
  markSharedElements(photo, card?.querySelector<HTMLElement>('[data-card-title]') ?? null);
}

/**
 * Runs a screen change with a view transition when the browser supports it; otherwise just runs it.
 * Only the content area takes part, so the top bar never moves. A transition that is still running
 * is skipped first, so names are never owned by two transitions at once.
 */
export function runViewTransition(update: () => void, options: TransitionOptions = {}) {
  rememberScroll();
  if (!canViewTransition()) {
    clearMarks();
    update();
    return;
  }
  const { direction = 'forward', rootId = 'contenido' } = options;
  active?.skipTransition();
  clearRoot();
  const root = document.getElementById(rootId);
  if (root) {
    root.style.viewTransitionName = PAGE;
    namedRoot = root;
  }
  document.documentElement.dataset.nav = direction;
  // Leaving a profile: the pet's card in the screen we arrive at receives photo and title back.
  const leavingProfile = currentProfilePetId();
  const transition = document.startViewTransition(() => {
    flushSync(update);
    if (leavingProfile) markCardOf(leavingProfile);
  });
  active = transition;
  // Aborts (for example a resize mid-way) are not errors for the user.
  transition.ready.catch(noop);
  const cleanup = () => {
    if (active !== transition) return; // a newer transition owns the names now
    active = null;
    clearRoot();
    clearMarks();
  };
  transition.finished.then(cleanup, cleanup);
}
