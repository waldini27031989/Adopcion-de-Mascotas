import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { createFavoriteService, type FavoriteService } from './favoriteService';

let db: Persistence;
let service: FavoriteService;

const has = (userId: string, petId: string) => db.favorites.get().some((f) => f.userId === userId && f.petId === petId);

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  service = createFavoriteService(db);
});

describe('favoriteService (RF-013, RN-016)', () => {
  it('marks a pet as a favorite of the user', () => {
    expect(service.like('usr-pablo', 'pet-luna')).toEqual({ ok: true, liked: true });
    expect(has('usr-pablo', 'pet-luna')).toBe(true);
  });

  it('keeps one favorite per user and pet (INV-15)', () => {
    service.like('usr-pablo', 'pet-luna');
    service.like('usr-pablo', 'pet-luna');
    expect(db.favorites.get().filter((f) => f.userId === 'usr-pablo' && f.petId === 'pet-luna')).toHaveLength(1);
  });

  it('refuses to mark the user\'s own pet (RN-004)', () => {
    expect(service.like('usr-ana', 'pet-luna')).toEqual({ ok: false, reason: 'own_pet' });
    expect(has('usr-ana', 'pet-luna')).toBe(false);
  });

  it('refuses an unknown pet or user', () => {
    expect(service.like('usr-pablo', 'pet-nope')).toEqual({ ok: false, reason: 'not_found' });
    expect(service.like('usr-nope', 'pet-luna')).toEqual({ ok: false, reason: 'not_found' });
  });

  it('removes the favorite on unlike and tolerates a repeat', () => {
    service.like('usr-pablo', 'pet-luna');
    expect(service.unlike('usr-pablo', 'pet-luna')).toEqual({ ok: true, liked: false });
    expect(service.unlike('usr-pablo', 'pet-luna')).toEqual({ ok: true, liked: false });
    expect(has('usr-pablo', 'pet-luna')).toBe(false);
  });

  it('toggles and reports the resulting state', () => {
    expect(service.toggle('usr-pablo', 'pet-luna')).toEqual({ ok: true, liked: true });
    expect(service.toggle('usr-pablo', 'pet-luna')).toEqual({ ok: true, liked: false });
  });

  it('does not touch the favorites of other users', () => {
    service.unlike('usr-pablo', 'pet-luna');
    expect(has('usr-marta', 'pet-luna')).toBe(true);
  });
});
