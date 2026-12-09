import { DomainError } from '../../domain/errors';
import type { StorageAdapter } from '../storage/StorageAdapter';

export interface StoreConfig<S> {
  adapter: StorageAdapter;
  key: string;
  parse(text: string): S;
  /** Runs on the draft just before writing (e.g. to bump `rev`). */
  beforeWrite?(draft: S): void;
}

/**
 * One storage key holding one JSON document. Reads are cached by raw text, so a change made by
 * another tab is picked up on the next read. Writes are all-or-nothing: the whole key in one call.
 */
export class Store<S> {
  private cachedText: string | null = null;
  private cached: S | null = null;
  /** Last raw text this instance wrote or saw; lets `refresh` ignore events that changed nothing. */
  private knownText: string | null | undefined = undefined;
  private readonly listeners = new Set<() => void>();

  constructor(private readonly config: StoreConfig<S>) {}

  /** Raw stored text, or null when the key does not exist. */
  readRaw(): string | null {
    return this.config.adapter.getItem(this.config.key);
  }

  /** Current validated state. Throws DomainError('corrupt_data') if missing or unreadable. */
  snapshot(): S {
    const text = this.readRaw();
    if (text === null) throw new DomainError('corrupt_data', 'corrupt data: missing');
    if (text !== this.cachedText || this.cached === null) {
      this.cached = this.config.parse(text);
      this.cachedText = text;
    }
    this.knownText = text;
    return this.cached;
  }

  /**
   * Runs `operation` on a private copy and writes the result in one call (02 §6.3). If the
   * operation throws, nothing is written. If the key changed meanwhile, fails with 'version_conflict'.
   */
  transact<T>(operation: (draft: S) => T): T {
    const before = this.readRaw();
    if (before === null) throw new DomainError('corrupt_data', 'corrupt data: missing');
    const draft = this.config.parse(before); // fresh object, safe to mutate
    const result = operation(draft);
    this.config.beforeWrite?.(draft);
    if (this.readRaw() !== before) throw new DomainError('version_conflict');
    this.writeState(draft);
    return result;
  }

  /** Replaces the whole document (used by reset). */
  replace(state: S): void {
    this.config.beforeWrite?.(state);
    this.writeState(state);
  }

  /** Writes raw text back (compensation after a failed two-key write); null removes the key. */
  restoreRaw(text: string | null): void {
    if (text === null) this.config.adapter.removeItem(this.config.key);
    else this.config.adapter.setItem(this.config.key, text);
  }

  /**
   * Called when another tab may have written this key (RF-020). Notifies subscribers only if the
   * stored text differs from what this instance last wrote or saw. It does not throw on damaged
   * data: subscribers find out when they read, and the data layer reports `corrupt_data`.
   */
  refresh(): boolean {
    const text = this.readRaw();
    if (text === this.knownText) return false;
    this.knownText = text;
    this.notify();
    return true;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(): void {
    for (const listener of [...this.listeners]) listener();
  }

  private writeState(state: S): void {
    const text = JSON.stringify(state);
    this.config.adapter.setItem(this.config.key, text);
    this.cachedText = text;
    this.cached = this.config.parse(text);
    this.knownText = text;
    this.notify();
  }
}
