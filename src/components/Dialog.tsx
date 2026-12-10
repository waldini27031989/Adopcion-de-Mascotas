import { X, type LucideIcon } from 'lucide-react';
import { animate, useIsPresent, useMotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { springs, useReducedMotionPreference } from '../motion';
import { useMediaQuery } from '../lib/useMediaQuery';
import { useModalLock } from '../motion/useModalLock';
import { useSwipe } from '../motion/useSwipe';

interface DialogProps {
  title: string;
  /** Label for the close button (icon-only, so it needs a name). */
  closeLabel: string;
  onClose: () => void;
  /** Icon in the header that hints at the weight of the action (presentation only). */
  icon?: LucideIcon;
  /** `danger` tints the icon for irreversible actions. */
  tone?: 'default' | 'danger';
  /** `sheet` is a bottom sheet at every width (menus, filters); `auto` is a sheet on phones and a centered panel from 768 px. */
  variant?: 'auto' | 'sheet';
  /** Closes when the dimmed backdrop is tapped. Off by default: a form or a confirmation must not vanish by accident. */
  dismissOnOutside?: boolean;
  children: ReactNode;
}

/** Pixels, or flick speed in px/s, past which a pulled-down sheet closes instead of springing back. */
const SHEET_CLOSE_DISTANCE = 120;
const SHEET_CLOSE_VELOCITY = 600;
const EXIT = { duration: 0.2, ease: [0.4, 0, 1, 1] as const };

/** Elements a pull must never start on: the user is pressing or editing them. */
const INTERACTIVE = 'button, a, input, select, textarea, label, [role="button"]';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog: a bottom sheet on mobile and a centered panel on larger screens (04 §9.1).
 * Moves focus inside, traps Tab, closes with Esc and returns focus to what opened it.
 * It enters with CSS; to leave with an animation the caller wraps it in `AnimatePresence`. On mobile
 * the sheet can also be pulled down to close it, from anywhere while its content is at the top (VD-21, VD-23);
 * the close button and Esc are the alternatives to that gesture (RNF-019).
 */
export function Dialog({ title, closeLabel, onClose, icon: Icon, tone = 'default', variant = 'auto', dismissOnOutside = false, children }: DialogProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const present = useIsPresent();
  const reduced = useReducedMotionPreference();
  const y = useMotionValue(0);
  // A sheet on narrow screens, a centered panel on wide ones; follows a rotation or a resize.
  const wide = useMediaQuery('(min-width: 768px)');
  const sheet = variant === 'sheet' || !wide;
  // A sheet whose content fits can take touches anywhere; one that scrolls keeps the body for scrolling.
  const [scrollable, setScrollable] = useState(false);
  useModalLock();

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || typeof ResizeObserver === 'undefined') return;
    const measure = () => setScrollable(panel.scrollHeight > panel.clientHeight + 1);
    const observer = new ResizeObserver(measure);
    observer.observe(panel);
    for (const child of Array.from(panel.children)) observer.observe(child);
    measure();
    return () => observer.disconnect();
  }, []);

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

  // Pulling down closes a sheet. It starts only on empty space or text while the content is scrolled to the
  // top, so scrolling the content and using its fields keep working; upward travel is left to scrolling.
  const swipe = useSwipe({
    axis: 'y',
    direction: 1,
    enabled: sheet,
    // With reduced motion the sheet does not follow the finger, but a long pull still closes it.
    track: !reduced,
    discreteDistance: SHEET_CLOSE_DISTANCE,
    canStart: (event) => (panelRef.current?.scrollTop ?? 0) <= 0 && !(event.target as HTMLElement).closest(INTERACTIVE),
    // Pulling down follows the finger; coming back above the start resists.
    onDrag: (delta) => y.set(delta > 0 ? delta : delta * 0.2),
    onRelease: ({ delta, velocity, dragged }) => {
      if (delta > SHEET_CLOSE_DISTANCE || velocity > SHEET_CLOSE_VELOCITY) onClose();
      else if (dragged) animate(y, 0, { ...springs.sheet, velocity });
    },
    onCancel: () => animate(y, 0, springs.sheet),
  });

  function onBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (dismissOnOutside && event.target === event.currentTarget) onClose();
  }

  return createPortal(
    <m.div
      className={`animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-plum-900/60 backdrop-blur-sm ${variant === 'auto' ? 'md:items-center md:p-6' : ''} ${present ? '' : 'pointer-events-none'}`}
      onKeyDown={onKeyDown}
      onClick={onBackdropClick}
      exit={{ opacity: 0, transition: reduced ? { duration: 0.01 } : EXIT }}
    >
      <m.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={{ y }}
        exit={reduced ? { opacity: 0, transition: { duration: 0.01 } } : !sheet ? { opacity: 0, y: 12, scale: 0.97, transition: EXIT } : { y: '100%', transition: EXIT }}
        {...swipe.handlers}
        className={`max-h-full w-full overflow-y-auto overscroll-contain bg-surface p-6 shadow-overlay ${sheet && !scrollable ? 'touch-none' : ''} ${
          variant === 'sheet'
            ? 'animate-sheet-in mx-auto max-w-xl rounded-t-sheet pb-[max(1.5rem,env(safe-area-inset-bottom))]'
            : 'animate-sheet-in md:animate-dialog-in rounded-t-sheet pb-[max(1.5rem,env(safe-area-inset-bottom))] md:max-w-md md:rounded-sheet md:pb-6'
        }`}
      >
        {/* Handle and header are always a pull zone: the browser leaves their touches to the page. */}
        <div className={sheet ? 'touch-none' : ''}>
        {sheet && <span aria-hidden className="mx-auto -mt-2 mb-3 block h-1.5 w-10 rounded-full bg-chalk-300" />}
        <div className="mb-4 flex items-start justify-between gap-4 border-b border-chalk-200 pb-3">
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
            className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-full text-plum pressable hover:bg-plum-100"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        </div>
        {children}
      </m.div>
    </m.div>,
    document.body,
  );
}
