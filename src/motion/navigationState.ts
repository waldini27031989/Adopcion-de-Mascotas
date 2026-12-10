/**
 * Navigation memory kept in the module (never in storage): the scroll position of each history
 * entry and where the tab currently is. It lets going back return to the same place (VD-22).
 */
const positions = new Map<string, number>();
let currentKey = 'default';
let currentIdx = 0;
let currentPath = '';

/** Index of the current entry as the router stores it in `history.state`; 0 when unknown. */
export function readHistoryIndex(): number {
  const idx = (window.history.state as { idx?: unknown } | null)?.idx;
  return typeof idx === 'number' ? idx : 0;
}

/** Saves where the user is on the screen that is about to be left. */
export function rememberScroll() {
  positions.set(currentKey, window.scrollY);
}

export function currentHistoryIndex(): number {
  return currentIdx;
}

/**
 * Called once the router has committed a location. A push starts at the top; a pop returns to the
 * saved position (and a page opened for the first time, such as a reload, is left alone).
 */
export function locationCommitted(key: string, type: 'PUSH' | 'POP' | 'REPLACE', pathname: string) {
  currentKey = key;
  currentPath = pathname;
  currentIdx = readHistoryIndex();
  document.documentElement.dataset.navPop = type === 'POP' ? '1' : '0';
  if (type === 'PUSH') window.scrollTo(0, 0);
  else if (type === 'POP' && positions.has(key)) window.scrollTo(0, positions.get(key) ?? 0);
}

const PROFILE = /^\/mascotas\/([^/]+)\/?$/;

/** Id of the pet whose profile is the committed screen, or null on any other screen. */
export function currentProfilePetId(): string | null {
  return PROFILE.exec(currentPath)?.[1] ?? null;
}

export function currentPathname(): string {
  return currentPath;
}

/** Path in the address bar (hash routes), without query. */
export function addressPath(): string {
  return window.location.hash.replace(/^#/, '').split('?')[0] ?? '';
}

/** Id of the pet whose profile the address bar points to (a back/forward not yet rendered). */
export function addressProfilePetId(): string | null {
  return PROFILE.exec(addressPath())?.[1] ?? null;
}
