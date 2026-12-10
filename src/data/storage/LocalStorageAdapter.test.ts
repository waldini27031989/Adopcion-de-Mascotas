import { afterEach, describe, expect, it, vi } from 'vitest';
import { ESTIMATED_CAPACITY, LocalStorageAdapter } from './LocalStorageAdapter';

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('LocalStorageAdapter', () => {
  it('reads, writes and removes keys', () => {
    const adapter = new LocalStorageAdapter();
    expect(adapter.getItem('k')).toBeNull();
    adapter.setItem('k', 'v');
    expect(adapter.getItem('k')).toBe('v');
    adapter.removeItem('k');
    expect(adapter.getItem('k')).toBeNull();
  });

  it('turns a quota error into a storage_full domain error', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(() => new LocalStorageAdapter().setItem('k', 'v')).toThrowError(
      expect.objectContaining({ code: 'storage_full' }),
    );
  });

  it('rethrows unrelated errors', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new TypeError('boom');
    });
    expect(() => new LocalStorageAdapter().setItem('k', 'v')).toThrow(TypeError);
  });
});

describe('LocalStorageAdapter.usage', () => {
  it('counts keys and values and reports the estimated capacity', () => {
    const adapter = new LocalStorageAdapter();
    expect(adapter.usage().used).toBe(0);
    adapter.setItem('ab', 'cdef');
    expect(adapter.usage()).toEqual({ used: 6, capacity: ESTIMATED_CAPACITY });
  });
});
