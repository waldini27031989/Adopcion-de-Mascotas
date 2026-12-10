import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../data/persistence';
import { getSeedData } from '../data/seed';
import { MemoryAdapter } from '../data/storage/MemoryAdapter';
import { ownerNotices, requesterNoticeIds } from '../domain/notices';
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

describe('noticeService.markRequesterSeen (D-30)', () => {
  const unseenFor = (userId: string) => requesterNoticeIds(db.requests.get(), userId).length;

  it('marks resolved requests as seen and leaves pending ones', () => {
    const adoption = createAdoptionService(db);
    // beforeEach already left Pablo's request on Luna pending; resolve two more.
    const max = adoption.request('usr-pablo', 'pet-max');
    const michi = adoption.request('usr-pablo', 'pet-michi');
    if (!max.ok || !michi.ok) throw new Error('expected success');
    adoption.accept('usr-ana', max.request.id);
    adoption.reject('usr-ana', michi.request.id);
    expect(unseenFor('usr-pablo')).toBe(2);

    expect(service.markRequesterSeen('usr-pablo')).toBe(2);
    expect(unseenFor('usr-pablo')).toBe(0);
    expect(db.requests.get().find((r) => r.petId === 'pet-luna' && r.requesterId === 'usr-pablo')?.status).toBe('pending');
  });

  it('does not touch the requests of other users', () => {
    const luis = createAdoptionService(db).request('usr-luis', 'pet-luna');
    if (!luis.ok) throw new Error('expected success');
    createAdoptionService(db).reject('usr-ana', luis.request.id);
    service.markRequesterSeen('usr-marta');
    expect(unseenFor('usr-luis')).toBe(1);
  });
});
