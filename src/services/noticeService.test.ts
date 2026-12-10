import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { ownerNotices } from '../domain/notices';
import { createAdoptionService } from './adoptionService';
import { createNoticeService, type NoticeService } from './noticeService';

let db: Persistence;
let service: NoticeService;

const unseenTotal = (ownerId: string) => ownerNotices(db.pets.get(), db.requests.get(), ownerId).total;

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  service = createNoticeService(db);
  createAdoptionService(db).request('usr-pablo', 'pet-luna');
});

describe('noticeService.markOwnerSeen (RF-015)', () => {
  it('lowers the owner\'s indicator only for the opened pet', () => {
    createAdoptionService(db).request('usr-pablo', 'pet-max');
    expect(unseenTotal('usr-ana')).toBe(2);
    service.markOwnerSeen('usr-ana', 'pet-luna');
    expect(unseenTotal('usr-ana')).toBe(1);
  });

  it('does nothing for someone else\'s pet (RN-012)', () => {
    expect(service.markOwnerSeen('usr-luis', 'pet-luna')).toBe(0);
    expect(unseenTotal('usr-ana')).toBe(1);
  });

  it('writes nothing when there is nothing new', () => {
    service.markOwnerSeen('usr-ana', 'pet-luna');
    const before = db.requests.get();
    expect(service.markOwnerSeen('usr-ana', 'pet-luna')).toBe(0);
    expect(db.requests.get()).toEqual(before);
  });
});
