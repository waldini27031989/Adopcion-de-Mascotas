import { afterEach, describe, expect, it, vi } from 'vitest';
import { isPlainClick } from './clicks';
import { addressProfilePetId, currentProfilePetId, locationCommitted, rememberScroll } from './navigationState';
import { canViewTransition, markCardOf, runViewTransition } from './viewTransition';

afterEach(() => {
  vi.restoreAllMocks();
  window.location.hash = '';
});

describe('navigation memory', () => {
  it('knows which pet profile is on screen and which one the address points to', () => {
    locationCommitted('k1', 'PUSH', '/mascotas/pet-luna');
    expect(currentProfilePetId()).toBe('pet-luna');
    locationCommitted('k2', 'PUSH', '/explorar/catalogo');
    expect(currentProfilePetId()).toBeNull();
    window.location.hash = '#/mascotas/pet-kira?x=1';
    expect(addressProfilePetId()).toBe('pet-kira');
  });

  it('starts a pushed screen at the top and returns a popped one to its saved place', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(420);
    locationCommitted('list', 'PUSH', '/explorar/catalogo');
    rememberScroll();
    locationCommitted('profile', 'PUSH', '/mascotas/pet-luna');
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
    locationCommitted('list', 'POP', '/explorar/catalogo');
    expect(scrollTo).toHaveBeenLastCalledWith(0, 420);
    expect(document.documentElement.dataset.navPop).toBe('1');
  });

  it('leaves the scroll alone on a first load', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    locationCommitted('never-seen', 'POP', '/favoritos');
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe('view transitions without support', () => {
  it('runs the update at once when the browser has no startViewTransition', () => {
    expect(canViewTransition()).toBe(false); // jsdom
    const update = vi.fn();
    runViewTransition(update, { direction: 'back' });
    expect(update).toHaveBeenCalledOnce();
  });

  it('does not touch the page when there is nothing to mark', () => {
    expect(() => markCardOf('pet-x')).not.toThrow();
  });
});

describe('isPlainClick', () => {
  const click = (init: Partial<MouseEvent> = {}) => ({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false, ...init }) as never;

  it('accepts a plain left click', () => {
    expect(isPlainClick(click(), {})).toBe(true);
  });

  it('leaves modified clicks, other targets and reloads to the browser', () => {
    expect(isPlainClick(click({ ctrlKey: true }), {})).toBe(false);
    expect(isPlainClick(click({ button: 1 }), {})).toBe(false);
    expect(isPlainClick(click(), { target: '_blank' })).toBe(false);
    expect(isPlainClick(click(), { reloadDocument: true })).toBe(false);
    expect(isPlainClick(click({ defaultPrevented: true }), {})).toBe(false);
  });
});
