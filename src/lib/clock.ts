// Time source for control fields (02 §6.6). Tests can freeze it with setClock.

let source: () => Date = () => new Date();

/** Current time as an ISO 8601 UTC string. */
export function now(): string {
  return source().toISOString();
}

/** Replaces the time source; pass null to restore the system clock. */
export function setClock(fn: (() => Date) | null): void {
  source = fn ?? (() => new Date());
}
