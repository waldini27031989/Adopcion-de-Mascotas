import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { createSessionStore, type SessionStore } from '../session/sessionStore';
import { createAuthService, type AuthService } from './authService';

let storage: MemoryAdapter; // LocalStorage, shared by every "tab"
let db: Persistence;
let session: SessionStore; // SessionStorage of this tab
let auth: AuthService;

const openTab = () => {
  const tabSession = createSessionStore(new MemoryAdapter());
  return { session: tabSession, auth: createAuthService(createPersistence(storage), tabSession) };
};

beforeEach(() => {
  storage = new MemoryAdapter();
  db = createPersistence(storage);
  db.reset(getSeedData());
  session = createSessionStore(new MemoryAdapter());
  auth = createAuthService(db, session);
});

describe('signIn / signOut (RF-001, RF-003)', () => {
  it('lists the seeded users', () => {
    expect(auth.listUsers().map((u) => u.name)).toContain('Ana Flores');
  });

  it('opens the session of this tab only', () => {
    const other = openTab();
    auth.signIn('usr-ana');
    expect(session.getUserId()).toBe('usr-ana');
    expect(other.session.getUserId()).toBeNull();
  });

  it('fails for an unknown user without opening a session', () => {
    expect(() => auth.signIn('usr-ghost')).toThrowError(expect.objectContaining({ code: 'not_found' }));
    expect(session.getUserId()).toBeNull();
  });

  it('signs out without touching the stored data or other tabs (CA-013)', () => {
    const other = openTab();
    auth.signIn('usr-ana');
    other.auth.signIn('usr-luis');
    auth.signOut();
    expect(session.getUserId()).toBeNull();
    expect(other.session.getUserId()).toBe('usr-luis');
    expect(db.users.get()).toHaveLength(4);
  });
});

describe('register (RF-002, D-27)', () => {
  it('creates a non-sample user and opens the session', () => {
    const result = auth.register({ name: ' Rosa ', phone: '+591 71111111' });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.user).toMatchObject({ name: 'Rosa', phone: '+591 71111111', email: null, isSample: false, version: 1 });
    expect(result.user.updatedBy).toBe(result.user.id);
    expect(session.getUserId()).toBe(result.user.id);
    expect(db.users.getById(result.user.id)).toEqual(result.user);
  });

  it('rejects an empty name without creating anything', () => {
    expect(auth.register({ name: '  ', phone: '71111111' })).toEqual({ ok: false, errors: { name: 'required' } });
    expect(db.users.get()).toHaveLength(4);
    expect(session.getUserId()).toBeNull();
  });

  it('requires a contact channel', () => {
    expect(auth.register({ name: 'Rosa' })).toEqual({ ok: false, errors: { contact: 'contact_required' } });
  });

  it('rejects a repeated phone however it is written and suggests the existing user (CA-018)', () => {
    const result = auth.register({ name: 'Otra Ana', phone: '591-7000-0001' });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors).toEqual({ contact: 'contact_taken' });
    expect(result.existingUser?.id).toBe('usr-ana');
    expect(db.users.get()).toHaveLength(4);
    expect(session.getUserId()).toBeNull();
  });

  it('rejects a repeated email ignoring case', () => {
    auth.register({ name: 'Rosa', email: 'rosa@mail.com' });
    session.clear();
    expect(auth.register({ name: 'Rosa 2', email: 'ROSA@Mail.com' })).toMatchObject({
      ok: false,
      errors: { contact: 'contact_taken' },
    });
  });

  it('sees a user registered in another tab a moment ago', () => {
    openTab().auth.register({ name: 'Rosa', phone: '71111111' });
    expect(auth.register({ name: 'Rosa B', phone: '71111111' })).toMatchObject({ ok: false });
  });
});

describe('resolveSession (D-32)', () => {
  it('returns the active user', () => {
    auth.signIn('usr-ana');
    expect(auth.resolveSession()?.id).toBe('usr-ana');
  });

  it('returns null without a session and leaves no notice', () => {
    expect(auth.resolveSession()).toBeNull();
    expect(session.getNotice()).toBeNull();
  });

  it('ends a session whose user no longer exists and leaves a notice', () => {
    expect(auth.register({ name: 'Rosa', phone: '71111111' }).ok).toBe(true);
    db.reset(getSeedData()); // restoring demo data removes registered users
    expect(auth.resolveSession()).toBeNull();
    expect(session.getUserId()).toBeNull();
    expect(session.getNotice()).toBe('user_missing');
  });

  it('keeps the session of a sample user after a restore', () => {
    auth.signIn('usr-ana');
    db.reset(getSeedData());
    expect(auth.resolveSession()?.id).toBe('usr-ana');
  });
});
