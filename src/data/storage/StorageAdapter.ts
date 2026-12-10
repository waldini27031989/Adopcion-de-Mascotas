/** Characters held by the store and the most it can hold; both count keys and values. */
export interface StorageUsage {
  used: number;
  capacity: number;
}

/**
 * Minimal synchronous key/value store of text (02 §6.1). Implementations must turn a full-quota
 * failure into DomainError('storage_full').
 */
export interface StorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  /** Space taken and available, to warn before the quota runs out (RNF-013). */
  usage(): StorageUsage;
}
