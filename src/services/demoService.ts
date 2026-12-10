import { getSeedData } from '../data/seed';
import type { InitialData, Persistence } from '../data/persistence';

export interface DemoService {
  /**
   * Replaces every collection with the demo data (RF-022). The caller must have asked for explicit
   * confirmation first (RN-019). All tabs receive the change; tabs whose user is gone return to
   * access through `authService.resolveSession` (D-32).
   */
  reset(): void;
}

export function createDemoService(db: Persistence, seed: () => InitialData = getSeedData): DemoService {
  return {
    // One write per key with rollback on failure, so no request or favorite can be left pointing
    // to a record that no longer exists (RNF-035).
    reset: () => db.reset(seed()),
  };
}
