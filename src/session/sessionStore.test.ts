import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { FILTERS_KEY, PASSED_KEY, SESSION_KEY, VIEW_KEY, createSessionStore, type SessionStore } from './sessionStore';

let storage: MemoryAdapter;
let session: SessionStore;

beforeEach(() => {
  storage = new MemoryAdapter();
  session = createSessionStore(storage);
});

describe('session store (RF-003, RN-002)', () => {
  it('has no session at first', () => {
    expect(session.getUserId()).toBeNull();
  });

  it('keeps only the user id and survives a "reload" (new store on the same storage)', () => {
    session.setUserId('usr-ana');
    expect(storage.getItem(SESSION_KEY)).toBe('{"userId":"usr-ana"}');
    expect(createSessionStore(storage).getUserId()).toBe('usr-ana');
  });

  it('clear() ends the session and empties the tab state (03 §3.3)', () => {
    session.setUserId('usr-ana');
    storage.setItem(PASSED_KEY, '["pet-luna"]');
    storage.setItem(FILTERS_KEY, '{}');
    session.clear();
    expect(session.getUserId()).toBeNull();
    expect(storage.getItem(PASSED_KEY)).toBeNull();
    expect(storage.getItem(FILTERS_KEY)).toBeNull();
  });

  it.each(['{nope', '[]', '{"userId":42}', '{"userId":""}', 'null'])(
    'treats damaged session data %j as no session and drops it (RF-001)',
    (text) => {
      storage.setItem(SESSION_KEY, text);
      expect(session.getUserId()).toBeNull();
      expect(storage.getItem(SESSION_KEY)).toBeNull();
    },
  );

  it('notifies on changes and stops after unsubscribe', () => {
    let calls = 0;
    const off = session.subscribe(() => calls++);
    session.setUserId('usr-ana');
    session.clear();
    session.setNotice('user_missing');
    expect(calls).toBe(3);
    off();
    session.setUserId('usr-luis');
    expect(calls).toBe(3);
  });

  it('keeps the notice until a new session starts', () => {
    session.setNotice('user_missing');
    expect(session.getNotice()).toBe('user_missing');
    session.setUserId('usr-ana');
    expect(session.getNotice()).toBeNull();
  });

  it('stores filters per tab, returns a stable object and clears them on sign-out (RF-012)', () => {
    const filters = { species: 'cat' as const, lifeStage: null, zoneId: 'cochabamba--sarco' };
    session.setFilters(filters);
    expect(session.getFilters()).toEqual(filters);
    expect(session.getFilters()).toBe(session.getFilters());
    expect(createSessionStore(storage).getFilters()).toEqual(filters);
    session.clear();
    expect(session.getFilters()).toEqual({ species: null, lifeStage: null, zoneId: null });
  });

  it.each(['{nope', 'null', '[]', '{"species":"bird","lifeStage":3,"zoneId":""}'])(
    'treats damaged filters %j as no filters',
    (text) => {
      storage.setItem(FILTERS_KEY, text);
      expect(session.getFilters()).toEqual({ species: null, lifeStage: null, zoneId: null });
    },
  );
});

describe('passed pets (RN-017)', () => {
  it('keeps passed ids for the tab, across a "reload", without repeats', () => {
    const storage = new MemoryAdapter();
    const store = createSessionStore(storage);
    store.pass('pet-a');
    store.pass('pet-b');
    store.pass('pet-a');
    expect([...createSessionStore(storage).getPassed()]).toEqual(['pet-a', 'pet-b']);
  });

  it('starts empty in a new tab and returns a stable set until it changes', () => {
    const store = createSessionStore(new MemoryAdapter());
    const first = store.getPassed();
    expect(first.size).toBe(0);
    expect(store.getPassed()).toBe(first);
    store.pass('pet-a');
    expect(store.getPassed()).not.toBe(first);
  });

  it('is emptied on sign-out and notifies listeners', () => {
    const store = createSessionStore(new MemoryAdapter());
    let calls = 0;
    store.subscribe(() => calls++);
    store.pass('pet-a');
    store.clear();
    expect(calls).toBe(2);
    expect(store.getPassed().size).toBe(0);
  });

  it('treats damaged data as nothing passed', () => {
    const storage = new MemoryAdapter();
    storage.setItem('adopt.passed', '{oops');
    expect(createSessionStore(storage).getPassed().size).toBe(0);
  });
});

describe('last Explore view', () => {
  it('is exploration until the tab picks one', () => {
    expect(createSessionStore(new MemoryAdapter()).getView()).toBe('cards');
  });

  it('remembers the chosen view, notifies once per change and is dropped on sign-out', () => {
    const storage = new MemoryAdapter();
    const store = createSessionStore(storage);
    let calls = 0;
    store.subscribe(() => calls++);
    store.setView('map');
    store.setView('map');
    expect(calls).toBe(1);
    expect(createSessionStore(storage).getView()).toBe('map');
    store.clear();
    expect(store.getView()).toBe('cards');
  });

  it('falls back to exploration when the stored value is not a view', () => {
    const storage = new MemoryAdapter();
    storage.setItem(VIEW_KEY, 'grid');
    expect(createSessionStore(storage).getView()).toBe('cards');
  });
});
