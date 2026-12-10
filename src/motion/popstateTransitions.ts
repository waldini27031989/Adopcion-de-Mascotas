import { addressPath, addressProfilePetId, currentHistoryIndex, currentPathname, currentProfilePetId, readHistoryIndex, rememberScroll } from './navigationState';
import { canViewTransition, LATERAL_ROOT, markCardOf, runViewTransition, type NavDirection } from './viewTransition';

/**
 * Makes the browser's back and forward buttons animate like any other screen change (VD-22).
 *
 * The router reacts to `popstate` by rendering at once, which would show the new screen before the
 * browser can capture the old one. So this listener runs first (capture phase), holds the event back
 * and replays it inside the view transition, where the router then renders the new screen.
 * If the browser already animated the gesture itself (`hasUAVisualTransition`) or the user asked for
 * reduced motion, the event goes through untouched.
 */
export function installPopstateTransitions(options: { lateral?: readonly string[] } = {}): () => void {
  const lateral = options.lateral ?? [];
  window.history.scrollRestoration = 'manual';
  let replaying = false;
  // Where the browser has the Navigation API, tell a real back/forward from a typed address (`push`).
  const navigation = (window as Window & { navigation?: EventTarget }).navigation;
  let lastType: string | null = null;
  const onNavigate = (event: Event) => {
    lastType = (event as Event & { navigationType?: string }).navigationType ?? null;
  };
  navigation?.addEventListener('navigate', onNavigate);

  function onPopState(event: PopStateEvent) {
    if (replaying) return;
    rememberScroll();
    const native = (event as PopStateEvent & { hasUAVisualTransition?: boolean }).hasUAVisualTransition === true;
    const typed = lastType !== null && lastType !== 'traverse';
    lastType = null;
    if (native || typed || !canViewTransition()) return;
    event.stopImmediatePropagation();
    let direction: NavDirection = readHistoryIndex() < currentHistoryIndex() ? 'back' : 'forward';
    let rootId: string | undefined;
    // Between sibling views of one screen only the view moves, sideways, in the order of the switcher.
    const from = lateral.indexOf(currentPathname());
    const to = lateral.indexOf(addressPath());
    if (from >= 0 && to >= 0 && from !== to) {
      direction = to > from ? 'lateral-next' : 'lateral-prev';
      rootId = LATERAL_ROOT;
    }
    // Going forward into a profile from a list: the card on screen is where the photo comes from.
    const target = addressProfilePetId();
    if (target && !currentProfilePetId()) markCardOf(target);
    runViewTransition(
      () => {
        replaying = true;
        try {
          window.dispatchEvent(new PopStateEvent('popstate', { state: window.history.state }));
        } finally {
          replaying = false;
        }
      },
      { direction, rootId },
    );
  }

  window.addEventListener('popstate', onPopState, { capture: true });
  return () => {
    window.removeEventListener('popstate', onPopState, { capture: true });
    navigation?.removeEventListener('navigate', onNavigate);
  };
}
