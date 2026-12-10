import { isNearLimit } from '../domain/validation/photo';
import { usePersistenceValue } from './persistenceContext';

/** Space taken in the browser storage; re-renders when data changes, here or in another tab. */
export function useStorageUsage() {
  // Primitives on purpose: an object built on each read would re-render in a loop.
  const used = usePersistenceValue((db) => db.usage().used);
  const capacity = usePersistenceValue((db) => db.usage().capacity);
  return { used, capacity, nearLimit: isNearLimit(used, capacity) };
}
