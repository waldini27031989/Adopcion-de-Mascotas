import { animate, useMotionValue, useTransform, type AnimationPlaybackControls, type MotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from 'react';
import { es } from '../i18n/es';
import { releaseVelocity, springs, useReducedMotionPreference } from '../motion';

/** Pixels the pointer must travel sideways before a release counts as a swipe when no move was tracked (04 §5.2). */
export const DRAG_THRESHOLD = 48;
/** Pixels of sideways travel after which a gesture becomes a drag that the cards follow. */
const DRAG_START = 6;
/** Slots farther than this from the active one are not mounted (04 §5.4). */
const MAX_DISTANCE = 2;
/** Fraction of a flick's velocity projected forward when choosing the card to land on. */
const PROJECTION_SECONDS = 0.12;
/** How much of the pull passes through when dragging past either end of the list. */
const RUBBER_BAND = 0.35;

export interface SlotStyle {
  transform: string;
  opacity: number;
}

const OPACITY = [1, 0.75, 0.45];

interface SlotValues {
  shift: number;
  depth: number;
  rotate: number;
  scale: number;
  opacity: number;
}

/** Geometry numbers of a slot at an integer distance `k` from the active card. */
function integerSlot(k: number): SlotValues {
  const distance = Math.min(Math.abs(k), MAX_DISTANCE);
  const sign = Math.sign(k);
  return {
    // The card is centered with -50%, then shifted by k·52 % of its width (plus 12 % when leaving the center).
    shift: -50 + k * 52 + sign * 12,
    depth: -120 * distance,
    rotate: sign === 0 ? 0 : -48 * sign,
    scale: 1 - 0.1 * distance,
    opacity: OPACITY[Math.abs(k)] ?? 0,
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Geometry at a fractional distance: the two neighboring integer slots, blended, so dragging is continuous. */
function slotValues(k: number): SlotValues {
  if (Number.isInteger(k)) return integerSlot(k);
  const low = integerSlot(Math.floor(k));
  const high = integerSlot(Math.ceil(k));
  const t = k - Math.floor(k);
  return {
    shift: lerp(low.shift, high.shift, t),
    depth: lerp(low.depth, high.depth, t),
    rotate: lerp(low.rotate, high.rotate, t),
    scale: lerp(low.scale, high.scale, t),
    opacity: lerp(low.opacity, high.opacity, t),
  };
}

/**
 * Geometry of one slot (04 §5.1). `k` is the signed distance to the active card and may be fractional
 * while the carousel is being dragged or settling.
 * With `flat` (reduced motion) there is no rotation or depth: only a sideways shift and fading.
 */
export function slotStyle(k: number, flat: boolean): SlotStyle {
  const v = slotValues(k);
  if (flat) return { transform: `translateX(${v.shift}%)`, opacity: v.opacity };
  return {
    transform: `translateX(${v.shift}%) translateZ(${v.depth}px) rotateY(${v.rotate}deg) scale(${v.scale})`,
    opacity: v.opacity,
  };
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
  const flat = useReducedMotionPreference();
  // Fractional position of the carousel: cards are placed from it, so a drag and a spring share one path.
  const pos = useMotionValue(activeIndex);
  const activeRef = useRef<HTMLDivElement>(null);
  // Only one spring may drive `pos` at a time; a stale one would keep overwriting a drag.
  const spring = useRef<AnimationPlaybackControls | null>(null);
  const gesture = useRef<{ startX: number; startPos: number; moved: boolean; samples: Array<[number, number]> } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dragged, setDragged] = useState(false);
  // Last index the carousel came to rest on; cards around it stay mounted until the spring ends.
  const [settled, setSettled] = useState(activeIndex);

  const go = (index: number) => onActiveChange(Math.max(0, Math.min(items.length - 1, index)));

  function settle(target: number, velocity = 0) {
    const transition = flat ? { duration: 0.15, ease: 'easeOut' as const } : { ...springs.card, velocity };
    spring.current?.stop();
    spring.current = animate(pos, target, { ...transition, onComplete: () => setSettled(target) });
  }

  // Keys, side-card clicks and drags all end here: whenever the active card changes, glide to it.
  // A drag release starts its own spring (with the flick velocity), so it is skipped here.
  useEffect(() => {
    if (!gesture.current?.moved) settle(activeIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  /** Pixels between two neighboring cards at rest, measured from the active card. */
  function step(): number {
    return (activeRef.current?.offsetWidth ?? 280) * 0.52;
  }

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
    spring.current?.stop();
    gesture.current = { startX: event.clientX, startPos: pos.get(), moved: false, samples: [[event.timeStamp, event.clientX]] };
    setDragged(false);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    const g = gesture.current;
    if (!g) return;
    const delta = event.clientX - g.startX;
    if (!g.moved) {
      if (Math.abs(delta) < DRAG_START || flat) return;
      g.moved = true;
      setDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    g.samples.push([event.timeStamp, event.clientX]);
    if (g.samples.length > 6) g.samples.shift();
    // One card of travel at most per gesture, with resistance past either end of the list.
    const raw = g.startPos - delta / step();
    const bounded = Math.max(activeIndex - 1, Math.min(activeIndex + 1, raw));
    const last = items.length - 1;
    pos.set(bounded < 0 ? bounded * RUBBER_BAND : bounded > last ? last + (bounded - last) * RUBBER_BAND : bounded);
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    const g = gesture.current;
    gesture.current = null;
    if (!g) return;
    const delta = event.clientX - g.startX;
    if (!g.moved) {
      // No move was tracked (a quick flick or a synthetic release): decide from the distance alone.
      if (Math.abs(delta) < DRAG_THRESHOLD) return;
      setDragged(true);
      go(activeIndex + (delta < 0 ? 1 : -1));
      return;
    }
    setDragging(false);
    setDragged(true);
    const cardsPerSecond = -releaseVelocity(g.samples, event.timeStamp) / step();
    const projected = pos.get() + cardsPerSecond * PROJECTION_SECONDS;
    const target = Math.max(0, Math.min(items.length - 1, Math.max(activeIndex - 1, Math.min(activeIndex + 1, Math.round(projected)))));
    if (target !== activeIndex) onActiveChange(target);
    settle(target, cardsPerSecond);
  }

  function handlePointerCancel() {
    if (gesture.current?.moved) {
      setDragging(false);
      settle(activeIndex);
    }
    gesture.current = null;
  }

  const radius = dragging ? MAX_DISTANCE + 1 : MAX_DISTANCE;
  return (
    <section
      aria-roledescription={es.explore.cards.carousel}
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      // Photos would start a native image drag, which cancels the pointer gesture.
      onDragStart={(event) => event.preventDefault()}
      className={`relative h-[27rem] touch-pan-y select-none overflow-hidden rounded-card ${dragging ? 'cursor-grabbing' : ''}`}
      style={{ perspective: flat ? undefined : '1200px' }}
    >
      {items.map((item, index) => {
        const k = index - activeIndex;
        if (Math.abs(k) > radius && Math.abs(index - settled) > radius) return null;
        const active = k === 0;
        return (
          <Slot
            key={getKey(item)}
            pos={pos}
            index={index}
            flat={flat}
            slotRef={active ? activeRef : undefined}
            label={getLabel(item, index, items.length)}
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
          </Slot>
        );
      })}
    </section>
  );
}

interface SlotProps {
  pos: MotionValue<number>;
  index: number;
  flat: boolean;
  label: string;
  slotRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** One card of the carousel: its transform and opacity derive from the shared position, with no re-render. */
function Slot({ pos, index, flat, label, slotRef, children }: SlotProps) {
  const transform = useTransform(pos, (p) => slotStyle(index - p, flat).transform);
  const opacity = useTransform(pos, (p) => slotStyle(index - p, flat).opacity);
  const zIndex = useTransform(pos, (p) => 10 - Math.round(Math.abs(index - p)));
  return (
    <m.div
      ref={slotRef}
      role="group"
      aria-roledescription={es.explore.cards.slide}
      aria-label={label}
      className="absolute left-1/2 top-4 w-[min(70vw,17rem)] will-change-transform"
      style={{ transform, opacity, zIndex }}
    >
      {children}
    </m.div>
  );
}
