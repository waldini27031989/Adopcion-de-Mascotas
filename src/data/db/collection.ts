import { DomainError } from '../../domain/errors';
import type { ControlFields } from '../../domain/types';

export type CreateInput<T extends ControlFields> = Omit<T, keyof ControlFields>;
export type UpdateChanges<T extends ControlFields> = Partial<CreateInput<T>>;

export interface Clock {
  now(): string;
  newId(): string;
}

/** Operations over one collection array. Control fields are set here, never by callers (03 §2). */
export interface Collection<T extends ControlFields> {
  get(): readonly T[];
  getById(id: string): T | undefined;
  /** `id` may be given for seed data; otherwise a UUID is assigned. Starts at version 1. */
  create(input: CreateInput<T>, actorId: string, id?: string): T;
  /** Fails with 'version_conflict' when `expectedVersion` is not the current one (RN-018). */
  update(id: string, changes: UpdateChanges<T>, expectedVersion: number, actorId: string): T;
  delete(id: string): void;
}

/** Binds a collection to a mutable array (the draft of a transaction). */
export function collectionOver<T extends ControlFields>(items: T[], clock: Clock): Collection<T> {
  const indexOf = (id: string) => items.findIndex((item) => item.id === id);

  return {
    get: () => items,
    getById: (id) => items.find((item) => item.id === id),

    create(input, actorId, id = clock.newId()) {
      if (indexOf(id) !== -1) throw new DomainError('rule_violation', `repeated id: ${id}`);
      const at = clock.now();
      const record = {
        ...input,
        id,
        version: 1,
        createdAt: at,
        updatedAt: at,
        updatedBy: actorId,
      } as T;
      items.push(record);
      return record;
    },

    update(id, changes, expectedVersion, actorId) {
      const index = indexOf(id);
      const current = items[index];
      if (!current) throw new DomainError('not_found');
      if (current.version !== expectedVersion) throw new DomainError('version_conflict');
      const updated = {
        ...current,
        ...changes,
        // Control fields come last so `changes` can never override them.
        id: current.id,
        version: current.version + 1,
        createdAt: current.createdAt,
        updatedAt: clock.now(),
        updatedBy: actorId,
      } as T;
      items[index] = updated;
      return updated;
    },

    delete(id) {
      const index = indexOf(id);
      if (index === -1) throw new DomainError('not_found');
      items.splice(index, 1);
    },
  };
}
