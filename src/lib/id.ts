/** New unique identifier (UUID); never derived from a list position (RNF-031). */
export function newId(): string {
  return crypto.randomUUID();
}
