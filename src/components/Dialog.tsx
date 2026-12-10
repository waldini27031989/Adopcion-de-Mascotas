import { X, type LucideIcon } from 'lucide-react';
import { animate, useIsPresent, useMotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useId, useRef, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { releaseVelocity, springs, useReducedMotionPreference } from '../motion';
import { useModalLock } from '../motion/useModalLock';

interface DialogProps {
  title: string;
  /** Label for the close button (icon-only, so it needs a name). */
  closeLabel: string;
  onClose: () => void;
  /** Icon in the header that hints at the weight of the action (presentation only). */
  icon?: LucideIcon;
  /** `danger` tints the icon for irreversible actions. */
  tone?: 'default' | 'danger';
  children: ReactNode;
}

/** Pixels, or flick speed in px/s, past which a pulled-down sheet closes instead of springing back. */
const SHEET_CLOSE_DISTANCE = 120;
const SHEET_CLOSE_VELOCITY = 600;
const EXIT = { duration: 0.2, ease: [0.4, 0, 1, 1] as const };

const WIDE = '(min-width: 768px)';
const readWide = () => typeof window.matchMedia === 'function' && window.matchMedia(WIDE).matches;
function subscribeWide(notify: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {};
  const query = window.matchMedia(WIDE);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog: a bottom sheet on mobile and a centered panel on larger screens (04 §9.1).
 * Moves focus inside, traps Tab, closes with Esc and returns focus to what opened it.
 * It enters with CSS; to leave with an animation the caller wraps it in `AnimatePresence`. On mobile
 * the sheet can also be pulled down by its header to close it (VD-21).
 */
export function Dialog({ title, closeLabel, onClose, icon: Icon, tone = 'default', children }: DialogProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  const reduced = useReducedMotionPreference();
  const y = useMotionValue(0);
  const pull = useRef<{ startY: number; samples: Array<[number, number]> } | null>(null);
  // A sheet on narrow screens, a centered panel on wide ones; follows a rotation or a resize.
  const wide = useSyncExternalStore(subscribeWide, readWide, () => false);
  useModalLock();

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    // Prefer the first form field over the close button.
    const first = panel?.querySelector<HTMLElement>('input, select, textarea') ?? panel?.querySelector<HTMLElement>(FOCUSABLE);
    first?.focus();
    return () => opener?.focus();
  }, []);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (!items || items.length === 0) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function pullStart(event: PointerEvent<HTMLElement>) {
    if (wide || reduced || (event.target as HTMLElement).closest('button')) return;
    pull.current = { startY: event.clientY, samples: [[event.timeStamp, event.clientY]] };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function pullMove(event: PointerEvent<HTMLElement>) {
    const gesture = pull.current;
    if (!gesture) return;
    gesture.samples.push([event.timeStamp, event.clientY]);
    if (gesture.samples.length > 5) gesture.samples.shift();
    // Pulling up resists; pulling down follows the finger.
    const delta = event.clientY - gesture.startY;
    y.set(delta > 0 ? delta : delta * 0.2);
  }

  function pullEnd(event: PointerEvent<HTMLElement>) {
    const gesture = pull.current;
    pull.current = null;
    if (!gesture) return;
    const velocity = releaseVelocity(gesture.samples, event.timeStamp);
    if (y.get() > SHEET_CLOSE_DISTANCE || velocity > SHEET_CLOSE_VELOCITY) onClose();
    else animate(y, 0, { ...springs.sheet, velocity });
  }

  return createPortal(
    <m.div
      className={`animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-plum-900/60 backdrop-blur-sm md:items-center md:p-6 ${present ? '' : 'pointer-events-none'}`}
      onKeyDown={onKeyDown}
      exit={{ opacity: 0, transition: reduced ? { duration: 0.01 } : EXIT }}
    >
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={{ y }}
        exit={reduced ? { opacity: 0, transition: { duration: 0.01 } } : wide ? { opacity: 0, y: 12, scale: 0.97, transition: EXIT } : { y: '100%', transition: EXIT }}
        className="animate-sheet-in md:animate-dialog-in max-h-full w-full overflow-y-auto rounded-t-sheet bg-surface p-6 shadow-overlay md:max-w-md md:rounded-sheet"
      >
        <div
          onPointerDown={pullStart}
          onPointerMove={pullMove}
          onPointerUp={pullEnd}
          onPointerCancel={pullEnd}
          className="mb-4 flex touch-none items-start justify-between gap-4 border-b border-chalk-200 pb-3 md:touch-auto">
          <div className="flex items-start gap-3">
            {Icon && (
              <span
                aria-hidden
                className={`flex size-10 shrink-0 items-center justify-center rounded-full ${tone === 'danger' ? 'bg-no-bg text-no-fg' : 'bg-plum-100 text-plum'}`}
              >
                <Icon size={20} />
              </span>
            )}
            <h2 id={titleId} className="font-display text-2xl font-semibold tracking-tight text-plum">
              {title}
            </h2>
          </div>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-full text-plum transition-colors duration-(--duration-fast) hover:bg-plum-100"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        {children}
      </m.div>
    </m.div>,
    document.body,
  );
}
