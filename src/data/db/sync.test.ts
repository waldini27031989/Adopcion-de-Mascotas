import { beforeEach, describe, expect, it } from 'vitest';
import type { User } from '../../domain/types';
import { createPersistence, type Persistence } from '../persistence';
import { MemoryAdapter } from '../storage/MemoryAdapter';
import { DB_KEY, PHOTOS_KEY } from './schema';

type NewUser = Omit<User, 'id' | 'version' | 'createdAt' | 'updatedAt' | 'updatedBy'>;
const user = (name: string): NewUser => ({ name, phone: '1', email: null, isSample: false });

/** Two "tabs": same storage, separate instances. Events are delivered by hand, as browsers do. */
let storage: MemoryAdapter;
let tabA: Persistence;
let tabB: Persistence;
let windowB: EventTarget;
let notificationsB: number;

const fire = (key: string | null) => windowB.dispatchEvent(new StorageEvent('storage', { key }));

beforeEach(() => {
  storage = new MemoryAdapter();
  tabA = createPersistence(storage);
  tabB = createPersistence(storage);
  tabA.reset({ users: [], pets: [], requests: [], favorites: [], photos: [] });
  windowB = new EventTarget();
  tabB.startSync(windowB);
  tabB.users.get(); // tab B has loaded the data
  notificationsB = 0;
  tabB.subscribe(() => notificationsB++);
});

describe('storage listener (RF-020)', () => {
  it('lets another tab see a write and notifies its subscribers', () => {
    tabA.users.create(user('Ana'), 'system');
    expect(notificationsB).toBe(0); // nothing arrives until the browser fires the event
    fire(DB_KEY);
    expect(notificationsB).toBe(1);
    expect(tabB.users.get().map((u) => u.name)).toEqual(['Ana']);
  });

  it('notifies for the photos key too', () => {
    tabA.photos.create({ petId: 'p', order: 0, kind: 'static', src: 'a.jpg', alt: 'a' }, 'u');
    fire(PHOTOS_KEY);
    expect(notificationsB).toBe(1);
    expect(tabB.photos.get()).toHaveLength(1);
  });

  it('ignores keys it does not own (session keys, other apps)', () => {
    fire('adopt.session');
    fire('adopt.filters');
    fire('other-app');
    expect(notificationsB).toBe(0);
  });

  it('does not notify when the stored text did not change', () => {
    fire(DB_KEY);
    expect(notificationsB).toBe(0);
  });

  it('treats a cleared LocalStorage as an external reset', () => {
    storage.removeItem(DB_KEY);
    storage.removeItem(PHOTOS_KEY);
    fire(null);
    expect(notificationsB).toBe(2); // one per key
    expect(tabB.hasData()).toBe(false);
    expect(() => tabB.users.get()).toThrowError(expect.objectContaining({ code: 'corrupt_data' }));
  });

  it('notifies on damaged external data and reports it when read, without throwing in the listener', () => {
    storage.setItem(DB_KEY, '{nope');
    expect(() => fire(DB_KEY)).not.toThrow();
    expect(notificationsB).toBe(1);
    expect(() => tabB.users.get()).toThrowError(expect.objectContaining({ code: 'corrupt_data' }));
  });

  it('recovers when the data becomes valid again', () => {
    storage.setItem(DB_KEY, '{nope');
    fire(DB_KEY);
    tabA.reset({ users: [], pets: [], requests: [], favorites: [], photos: [] });
    fire(DB_KEY);
    expect(tabB.users.get()).toEqual([]);
  });

  it('keeps one listener per instance and stops on request', () => {
    const stop = tabB.startSync(windowB);
    expect(tabB.startSync(windowB)).toBe(stop);
    tabA.users.create(user('Ana'), 'system');
    fire(DB_KEY);
    expect(notificationsB).toBe(1); // a duplicate listener would have made it 2

    stop();
    tabA.users.create(user('Pablo'), 'system');
    fire(DB_KEY);
    expect(notificationsB).toBe(1);
  });

  it('does not duplicate the local notification of the writing tab', () => {
    let notificationsA = 0;
    const windowA = new EventTarget();
    tabA.startSync(windowA);
    tabA.subscribe(() => notificationsA++);
    tabA.users.create(user('Ana'), 'system');
    expect(notificationsA).toBe(1);
    windowA.dispatchEvent(new StorageEvent('storage', { key: DB_KEY })); // stray event
    expect(notificationsA).toBe(1);
  });
});
