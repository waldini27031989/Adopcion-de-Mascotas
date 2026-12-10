import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { es } from '../i18n/es';

/** Pixels the pointer must travel sideways before a drag moves the carousel (04 §5.2). */
export const DRAG_THRESHOLD = 48;
/** Slots farther than this from the active one are not mounted (04 §5.4). */
const MAX_DISTANCE = 2;

export interface SlotStyle {
  transform: string;
  opacity: number;
}

const OPACITY = [1, 0.75, 0.45];

/**
 * Geometry of one slot (04 §5.1). `k` is the signed distance to the active card.
 * With `flat` (reduced motion) there is no rotation or depth: only a sideways shift and fading.
 */
export function slotStyle(k: number, flat: boolean): SlotStyle {
  const distance = Math.min(Math.abs(k), MAX_DISTANCE);
  const sign = Math.sign(k);
  const opacity = OPACITY[Math.abs(k)] ?? 0;
  // The card is centered with -50%, then shifted by k·52 % of its width (plus 12 % when leaving the center).
  const shift = -50 + k * 52 + sign * 12;
  if (flat) return { transform: `translateX(${shift}%)`, opacity };
  const rotate = sign === 0 ? 0 : -48 * sign;
  const scale = 1 - 0.1 * distance;
  return {
    transform: `translateX(${shift}%) translateZ(${-120 * distance}px) rotateY(${rotate}deg) scale(${scale})`,
    opacity,
  };
}

/** True when the user asked for less motion; safe where `matchMedia` does not exist. */
function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

interface CoverFlowProps<T> {
  items: readonly T[];
  getKey: (item: T) => string;
  /** Accessible name of each card, e.g. «Mascota 3 de 12: Luna». */
  getLabel: (item: T, index: number, total: number) => string;
  /** Name of the control that selects a side card. */
  getSelectLabel: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  activeIndex: number;
  onActiveChange: (index: number) => void;
  /** Accessible name of the whole carousel. */
  label: string;
  /** Extra keys on the focused carousel (the owner adds P, L and Enter). */
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
}

/**
 * 3D carousel of the Exploration view (VD-05, 04 §5). Dragging sideways moves between cards, a side
 * card selects itself on click, arrows move with the carousel focused, and only the active card is
 * focusable. It knows nothing about pets: the owner decides what a card shows.
 */
export function CoverFlow<T>({
  items,
  getKey,
  getLabel,
  getSelectLabel,
  renderItem,
  activeIndex,
  onActiveChange,
  label,
  onKeyDown,
}: CoverFlowProps<T>) {
  const flat = prefersReducedMotion();
  const dragStart = useRef<number | null>(null);
  const [dragged, setDragged] = useState(false);

  const go = (index: number) => onActiveChange(Math.max(0, Math.min(items.length - 1, index)));

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      go(activeIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      go(activeIndex - 1);
    } else {
      onKeyDown?.(event);
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    dragStart.current = event.clientX;
    setDragged(false);
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    if (dragStart.current === null) return;
    const delta = event.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(delta) < DRAG_THRESHOLD) return;
    setDragged(true);
    go(activeIndex + (delta < 0 ? 1 : -1));
  }

  return (
    <section
      aria-roledescription={es.explore.cards.carousel}
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => (dragStart.current = null)}
      className="relative h-[27rem] touch-pan-y select-none overflow-hidden rounded-card"
      style={{ perspective: flat ? undefined : '1200px' }}
    >
      {items.map((item, index) => {
        const k = index - activeIndex;
        if (Math.abs(k) > MAX_DISTANCE) return null;
        const active = k === 0;
        const { transform, opacity } = slotStyle(k, flat);
        return (
          <div
            key={getKey(item)}
            role="group"
            aria-roledescription={es.explore.cards.slide}
            aria-label={getLabel(item, index, items.length)}
            className="absolute left-1/2 top-4 w-[min(70vw,17rem)]"
            style={{
              transform,
              opacity,
              zIndex: 10 - Math.abs(k),
              transition: `transform ${flat ? 150 : 600}ms var(--ease-out), opacity ${flat ? 150 : 600}ms var(--ease-out)`,
            }}
          >
            {/* Side cards are inert: only the active one can be focused or pressed (04 §5.4). */}
            <div inert={!active}>{renderItem(item)}</div>
            {active ? (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-4 top-full h-16 bg-gradient-to-b from-plum/60 to-transparent"
              />
            ) : (
              <button
                type="button"
                tabIndex={-1}
                aria-label={getSelectLabel(item)}
                onClick={() => !dragged && go(index)}
                className="absolute inset-0 cursor-pointer rounded-sheet bg-plum-900/45 transition-colors duration-(--duration-base) hover:bg-plum-900/25"
              />
            )}
          </div>
        );
      })}
    </section>
  );
}
