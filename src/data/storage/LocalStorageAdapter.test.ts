import { afterEach, describe, expect, it, vi } from 'vitest';
import { LocalStorageAdapter } from './LocalStorageAdapter';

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
