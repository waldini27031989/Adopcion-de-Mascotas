import { X, type LucideIcon } from 'lucide-react';
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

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

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog: a bottom sheet on mobile and a centered panel on larger screens (04 §9.1).
 * Moves focus inside, traps Tab, closes with Esc and returns focus to what opened it.
 */
export function Dialog({ title, closeLabel, onClose, icon: Icon, tone = 'default', children }: DialogProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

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

  return createPortal(
    <div
      className="animate-fade-in fixed inset-0 z-50 flex items-end justify-center bg-plum-900/60 backdrop-blur-sm md:items-center md:p-6"
      onKeyDown={onKeyDown}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="animate-rise-in max-h-full w-full overflow-y-auto rounded-t-sheet bg-surface p-6 shadow-overlay md:max-w-md md:rounded-sheet"
      >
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
            className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-full text-plum transition-colors duration-(--duration-fast) hover:bg-plum-100"
          >
            <X aria-hidden size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
