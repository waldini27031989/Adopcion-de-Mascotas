import { DomainError } from '../../domain/errors';
import type { StorageAdapter, StorageUsage } from './StorageAdapter';

/** Typical per-origin quota, in characters (02 §5.3). Browsers do not report the real one. */
export const ESTIMATED_CAPACITY = 5_000_000;

// Browsers disagree on the quota error: name varies, and legacy codes are 22 (WebKit/Blink) and 1014 (Firefox).
function isQuotaError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'QuotaExceededError' ||
      error.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
      error.code === 22 ||
      error.code === 1014)
  );
}

/** The only adapter that touches the browser's LocalStorage (RNF-025, AD-09). */
export class LocalStorageAdapter implements StorageAdapter {
  getItem(key: string): string | null {
    return localStorage.getItem(key);
  }

  setItem(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      if (isQuotaError(error)) throw new DomainError('storage_full');
      throw error;
    }
  }

  removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  usage(): StorageUsage {
    let used = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key !== null) used += key.length + (localStorage.getItem(key)?.length ?? 0);
    }
    return { used, capacity: ESTIMATED_CAPACITY };
  }
}
