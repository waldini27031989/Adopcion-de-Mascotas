import { describe, expect, it } from 'vitest';
import { createPersistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { checkIntegrity } from '../domain/validation/integrity';
import { createSessionStore } from '../session/sessionStore';
import { createAuthService } from './authService';
import { createDemoService } from './demoService';

describe('demoService.reset (RF-022)', () => {
  it('replaces modified data with the demo data, dropping users added later', () => {
    const db = createPersistence(new MemoryAdapter());
    db.reset(getSeedData());
    const seedUsers = db.users.get().length;
    const { id } = db.users.create({ name: 'Luis', phone: '70000001', email: null, isSample: false }, 'actor');
    expect(db.users.get()).toHaveLength(seedUsers + 1);

    createDemoService(db).reset();

    expect(db.users.get()).toHaveLength(seedUsers);
    expect(db.users.getById(id)).toBeUndefined();
  });

  it('leaves no request or favorite pointing to a missing record (CA-016)', () => {
    const db = createPersistence(new MemoryAdapter());
    db.reset(getSeedData());
    createDemoService(db).reset();
    const data = {
      users: [...db.users.get()],
      pets: [...db.pets.get()],
      requests: [...db.requests.get()],
      favorites: [...db.favorites.get()],
      photos: [...db.photos.get()],
    };
    expect(checkIntegrity(data, () => true)).toEqual([]);
  });

  it('notifies subscribers so open screens refresh', () => {
    const db = createPersistence(new MemoryAdapter());
    db.reset(getSeedData());
    let calls = 0;
    db.subscribe(() => calls++);
    createDemoService(db).reset();
    expect(calls).toBeGreaterThan(0);
  });

  it('sends a tab with a registered user back to access, and keeps sample-user tabs (CA-016, D-32)', () => {
    const storage = new MemoryAdapter();
    const db = createPersistence(storage);
    db.reset(getSeedData());
    const registeredTab = createSessionStore(new MemoryAdapter());
    const sampleTab = createSessionStore(new MemoryAdapter());
    const registered = createAuthService(db, registeredTab).register({ name: 'Luis', phone: '70000001', email: '' });
    if (!registered.ok) throw new Error('registration failed');
    const sampleUser = db.users.get().find((u) => u.isSample)!;
    sampleTab.setUserId(sampleUser.id);

    createDemoService(db).reset();

    expect(createAuthService(db, registeredTab).resolveSession()).toBeNull();
    expect(registeredTab.getNotice()).toBe('user_missing');
    expect(createAuthService(db, sampleTab).resolveSession()?.id).toBe(sampleUser.id);
  });
});
