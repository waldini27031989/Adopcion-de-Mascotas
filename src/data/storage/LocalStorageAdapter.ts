import { DomainError } from '../../domain/errors';
import type { StorageAdapter } from './StorageAdapter';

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
}
