import { act, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { DB_KEY } from '../data/db/schema';
import { createPersistence, type Persistence } from '../data/persistence';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { PersistenceProvider, usePersistenceValue } from './persistenceContext';

function UserCount() {
  const count = usePersistenceValue((db) => db.users.get().length);
  return <p>users: {count}</p>;
}

let tabA: Persistence;
let tabB: Persistence;
let windowB: EventTarget;

beforeEach(() => {
  const storage = new MemoryAdapter();
  tabA = createPersistence(storage);
  tabB = createPersistence(storage);
  tabA.reset({ users: [], pets: [], requests: [], favorites: [], photos: [] });
  windowB = new EventTarget();
  tabB.startSync(windowB);
});

const newUser = { name: 'Ana', phone: '1', email: null, isSample: false };

describe('usePersistenceValue', () => {
  it('re-renders on a local write', () => {
    render(<PersistenceProvider value={tabB}><UserCount /></PersistenceProvider>);
    expect(screen.getByText('users: 0')).toBeInTheDocument();
    act(() => void tabB.users.create(newUser, 'system'));
    expect(screen.getByText('users: 1')).toBeInTheDocument();
  });

  it('re-renders when another tab writes (CA-014, logic only)', () => {
    render(<PersistenceProvider value={tabB}><UserCount /></PersistenceProvider>);
    act(() => {
      tabA.users.create(newUser, 'system');
      windowB.dispatchEvent(new StorageEvent('storage', { key: DB_KEY }));
    });
    expect(screen.getByText('users: 1')).toBeInTheDocument();
  });
});
