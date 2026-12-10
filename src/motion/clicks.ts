import type { MouseEvent } from 'react';

/** True for a plain left click that the app may turn into an animated navigation (not a new tab, download or modified click). */
export function isPlainClick(
  event: MouseEvent,
  link: { target?: string; reloadDocument?: boolean },
): boolean {
  const plain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
  return plain && !event.defaultPrevented && (!link.target || link.target === '_self') && !link.reloadDocument;
}
