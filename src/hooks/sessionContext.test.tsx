import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { createSessionStore, type SessionStore } from '../session/sessionStore';
import { PersistenceProvider } from './persistenceContext';
import { SessionProvider, useSession } from './sessionContext';

function Who() {
  const { userId, user } = useSession();
  return <p>{user ? `user: ${user.name}` : `no user (${userId ?? 'no session'})`}</p>;
}

let db: Persistence;
let session: SessionStore;

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  session = createSessionStore(new MemoryAdapter());
});

const renderWho = () =>
  render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <Who />
      </SessionProvider>
    </PersistenceProvider>,
  );

describe('useSession', () => {
  it('has no user without a session', () => {
    renderWho();
    expect(screen.getByText('no user (no session)')).toBeInTheDocument();
  });

  it('follows the tab session and shows live user data', () => {
    renderWho();
    act(() => session.setUserId('usr-ana'));
    expect(screen.getByText('user: Ana Flores')).toBeInTheDocument();
    const ana = db.users.getById('usr-ana')!;
    act(() => void db.users.update(ana.id, { name: 'Ana F.' }, ana.version, ana.id));
    expect(screen.getByText('user: Ana F.')).toBeInTheDocument();
  });

  it('reports a session whose user is gone', () => {
    session.setUserId('usr-ghost');
    renderWho();
    expect(screen.getByText('no user (usr-ghost)')).toBeInTheDocument();
  });
});
