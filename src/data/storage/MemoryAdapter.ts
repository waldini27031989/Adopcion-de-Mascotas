import { DomainError } from '../../domain/errors';
import type { StorageAdapter, StorageUsage } from './StorageAdapter';

/** In-memory adapter for tests. `capacity` (characters across all values) simulates a full quota. */
export class MemoryAdapter implements StorageAdapter {
  private readonly items = new Map<string, string>();

  constructor(private capacity = Number.POSITIVE_INFINITY) {}

  setCapacity(capacity: number): void {
    this.capacity = capacity;
  }

  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    let used = value.length;
    for (const [k, v] of this.items) if (k !== key) used += v.length;
    if (used > this.capacity) throw new DomainError('storage_full');
    this.items.set(key, value);
  }

  removeItem(key: string): void {
    this.items.delete(key);
  }

  usage(): StorageUsage {
    let used = 0;
    for (const v of this.items.values()) used += v.length;
    return { used, capacity: this.capacity };
  }
}
