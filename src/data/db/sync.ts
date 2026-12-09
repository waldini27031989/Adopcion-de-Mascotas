/** The part of `window` the listener needs; tests pass a plain EventTarget. */
export type StorageEventSource = Pick<EventTarget, 'addEventListener' | 'removeEventListener'>;

/**
 * The only `storage` listener of the app (02 §6.4); no component listens on its own and there is
 * no polling. The event fires in the *other* tabs, never in the one that wrote. `onKey` maps a
 * storage key to its refresh function. A `null` key means LocalStorage was cleared from outside,
 * so every key is refreshed (an external reset). Returns a function that removes the listener.
 */
export function listenToStorage(
  target: StorageEventSource,
  onKey: Record<string, () => void>,
): () => void {
  const handler = (event: Event) => {
    const { key } = event as StorageEvent;
    if (key === null) {
      for (const refresh of Object.values(onKey)) refresh();
      return;
    }
    onKey[key]?.();
  };
  target.addEventListener('storage', handler);
  return () => target.removeEventListener('storage', handler);
}
