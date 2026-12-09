/**
 * Minimal synchronous key/value store of text (02 §6.1). Implementations must turn a full-quota
 * failure into DomainError('storage_full').
 */
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}
