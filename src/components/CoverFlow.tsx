import { animate, useMotionValue, useTransform, type AnimationPlaybackControls, type MotionValue } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { es } from '../i18n/es';
import { useMediaQuery, NARROW_QUERY } from '../lib/useMediaQuery';
import { IconButton } from './IconButton';
import { springs, useReducedMotionPreference } from '../motion';
import { useSwipe } from '../motion/useSwipe';

/** Pixels the pointer must travel sideways before a release counts as a swipe when no move was tracked (04 §5.2). */
export const DRAG_THRESHOLD = 48;
/** Pixels of sideways travel after which a gesture becomes a drag that the cards follow. */
const DRAG_START = 6;
/** Slots farther than this from the active one are not mounted (04 §5.4). */
const MAX_DISTANCE = 2;
/** Fraction of a flick's velocity projected forward when choosing the card to land on. */
const PROJECTION_SECONDS = 0.12;
/** Share of the slot-to-slot distance the pointer must cover for the cards to follow it one to one. */
const FOLLOW = 0.8;
/** How much of the pull passes through when dragging past either end of the list. */
const RUBBER_BAND = 0.35;

export interface SlotStyle {
  transform: string;
  opacity: number;
}

/** Screen class that picks the geometry of the carousel: flat on phones, light 3D on tablets, full 3D on desktops (04 §5.1). */
export type CoverProfile = 'phone' | 'tablet' | 'desktop';

interface ProfileGeometry {
  /** Sideways offset of the slot, in % of the card width, at distance 0, 1 and 2. */
  shift: readonly [number, number, number];
  depth: readonly [number, number, number];
  rotate: number;
  scale: readonly [number, number, number];
  opacity: readonly [number, number, number];
  perspective: number;
  /** Width of the active card; height always fills the stage. */
  slotClass: string;
}

const GEOMETRY: Record<CoverProfile, ProfileGeometry> = {
  // Flat and edge to edge: the card takes the whole stage width and the neighbors wait just outside it.
  phone: { shift: [0, 103, 206], depth: [0, 0, 0], rotate: 0, scale: [1, 0.94, 0.9], opacity: [1, 0.7, 0], perspective: 1200, slotClass: 'w-full' },
  tablet: { shift: [0, 78, 140], depth: [0, -100, -200], rotate: 24, scale: [1, 0.9, 0.8], opacity: [1, 0.8, 0.4], perspective: 1400, slotClass: 'w-[min(28rem,calc(100%-7rem))]' },
  desktop: { shift: [0, 66, 118], depth: [0, -140, -280], rotate: 36, scale: [1, 0.84, 0.7], opacity: [1, 0.85, 0.5], perspective: 1800, slotClass: 'aspect-[5/6]' },
};

/** Phone, tablet or desktop by viewport width. Where `matchMedia` is missing (tests) it is desktop. */
export function useCoverProfile(): CoverProfile {
  const phone = useMediaQuery(NARROW_QUERY);
  const desktop = useMediaQuery('(min-width: 1024px)', true);
  if (phone) return 'phone';
  return desktop ? 'desktop' : 'tablet';
}

interface SlotValues {
  shift: number;
  depth: number;
  rotate: number;
  scale: number;
  opacity: number;
}

/** Geometry numbers of a slot at an integer distance `k` from the active card. */
function integerSlot(k: number, profile: CoverProfile): SlotValues {
  const g = GEOMETRY[profile];
  const distance = Math.min(Math.abs(k), MAX_DISTANCE);
  const sign = Math.sign(k);
  return {
    // The card is centered with -50%, then shifted sideways by a share of its own width.
    shift: -50 + sign * g.shift[distance]!,
    depth: g.depth[distance]!,
    rotate: -g.rotate * sign,
    scale: g.scale[distance]!,
    opacity: Math.abs(k) > MAX_DISTANCE ? 0 : g.opacity[Math.abs(k)]!,
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Geometry at a fractional distance: the two neighboring integer slots, blended, so dragging is continuous. */
function slotValues(k: number, profile: CoverProfile): SlotValues {
  if (Number.isInteger(k)) return integerSlot(k, profile);
  const low = integerSlot(Math.floor(k), profile);
  const high = integerSlot(Math.ceil(k), profile);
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
export function slotStyle(k: number, flat: boolean, profile: CoverProfile = 'desktop'): SlotStyle {
  const v = slotValues(k, profile);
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
  /** `active` is true for the card in front: only it should show controls. */
  renderItem: (item: T, active: boolean) => ReactNode;
  activeIndex: number;
  onActiveChange: (index: number) => void;
  /** Accessible name of the whole carousel. */
  label: string;
  /** Names of the previous / next arrows shown on tablets and desktops; without them there are no arrows. */
  arrowLabels?: { previous: string; next: string };
  /** Sizing of the carousel (it needs a definite height, e.g. `flex-1`). */
  className?: string;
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
  arrowLabels,
  className = 'h-[27rem]',
  onKeyDown,
}: CoverFlowProps<T>) {
  const flat = useReducedMotionPreference();
  const profile = useCoverProfile();
  // Fractional position of the carousel: cards are placed from it, so a drag and a spring share one path.
  const pos = useMotionValue(activeIndex);
  const activeRef = useRef<HTMLDivElement>(null);
  // Only one spring may drive `pos` at a time; a stale one would keep overwriting a drag.
  const spring = useRef<AnimationPlaybackControls | null>(null);
  const startPos = useRef(activeIndex);
  const [dragging, setDragging] = useState(false);
  const [dragged, setDragged] = useState(false);
  // Last index the carousel came to rest on; cards around it stay mounted until the spring ends.
  const [settled, setSettled] = useState(activeIndex);

  const go = (index: number) => {
    if (Number.isFinite(index)) onActiveChange(Math.max(0, Math.min(items.length - 1, index)));
  };

  function settle(target: number, velocity = 0) {
    const transition = flat ? { duration: 0.15, ease: 'easeOut' as const } : { ...springs.card, velocity };
    spring.current?.stop();
    spring.current = animate(pos, target, { ...transition, onComplete: () => setSettled(target) });
  }

  /** Pixels between two neighboring cards at rest, measured from the active card. */
  function step(): number {
    // Never 0: a zero-width slot (mid-resize) would turn a tap into 0 / 0 = NaN.
    return Math.max(1, (activeRef.current?.offsetWidth || 280) * GEOMETRY[profile].shift[1] * FOLLOW / 100);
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

  const swipe = useSwipe({
    axis: 'x',
    // Reduced motion: no following, but a swipe past the threshold still moves one card.
    track: !flat,
    startDistance: DRAG_START,
    discreteDistance: DRAG_THRESHOLD,
    onStart: () => {
      spring.current?.stop();
      startPos.current = pos.get();
      setDragged(false);
    },
    onActivate: () => setDragging(true),
    onDrag: (delta) => {
      // One card of travel at most per gesture, with resistance past either end of the list.
      const raw = startPos.current - delta / step();
      const bounded = Math.max(activeIndex - 1, Math.min(activeIndex + 1, raw));
      const last = items.length - 1;
      pos.set(bounded < 0 ? bounded * RUBBER_BAND : bounded > last ? last + (bounded - last) * RUBBER_BAND : bounded);
    },
    onRelease: ({ delta, velocity, dragged: wasDragged }) => {
      if (!wasDragged) {
        setDragged(true);
        go(activeIndex + (delta < 0 ? 1 : -1));
        return;
      }
      setDragging(false);
      setDragged(true);
      const cardsPerSecond = -velocity / step();
      const projected = pos.get() + cardsPerSecond * PROJECTION_SECONDS;
      const target = Math.max(0, Math.min(items.length - 1, Math.max(activeIndex - 1, Math.min(activeIndex + 1, Math.round(projected) || 0))));
      if (Number.isFinite(target) && target !== activeIndex) onActiveChange(target);
      settle(target, cardsPerSecond);
    },
    onCancel: () => {
      setDragging(false);
      settle(activeIndex);
    },
  });

  // Keys, side-card clicks and drags all end here: whenever the active card changes, glide to it.
  // A drag release starts its own spring (with the flick velocity), so it is skipped here.
  useEffect(() => {
    if (!swipe.isDragging()) settle(activeIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex]);

  const radius = dragging ? MAX_DISTANCE + 1 : MAX_DISTANCE;
  return (
    <section
      aria-roledescription={es.explore.cards.carousel}
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      {...swipe.handlers}
      // Photos would start a native image drag, which cancels the pointer gesture.
      onDragStart={(event) => event.preventDefault()}
      className={`relative touch-pan-y select-none overflow-hidden md:rounded-card ${className} ${dragging ? 'cursor-grabbing' : ''}`}
      style={{ perspective: flat ? undefined : `${GEOMETRY[profile].perspective}px` }}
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
            profile={profile}
            slotRef={active ? activeRef : undefined}
            label={getLabel(item, index, items.length)}
          >
            {/* Side cards are inert: only the active one can be focused or pressed (04 §5.4). */}
            <div inert={!active} className="h-full">{renderItem(item, active)}</div>
            {!active && (
              <button
                type="button"
                tabIndex={-1}
                aria-label={getSelectLabel(item)}
                onClick={() => !dragged && go(index)}
                className="absolute inset-0 cursor-pointer md:rounded-sheet bg-plum-900/20 transition-colors duration-(--duration-base) hover:bg-transparent"
              />
            )}
          </Slot>
        );
      })}
      {arrowLabels && (
        <>
          <Arrow side="left" label={arrowLabels.previous} disabled={activeIndex === 0} onClick={() => go(activeIndex - 1)} />
          <Arrow side="right" label={arrowLabels.next} disabled={activeIndex === items.length - 1} onClick={() => go(activeIndex + 1)} />
        </>
      )}
    </section>
  );
}

interface SlotProps {
  pos: MotionValue<number>;
  index: number;
  flat: boolean;
  profile: CoverProfile;
  label: string;
  slotRef?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/** One card of the carousel: its transform and opacity derive from the shared position, with no re-render. */
function Slot({ pos, index, flat, profile, label, slotRef, children }: SlotProps) {
  const transform = useTransform(pos, (p) => slotStyle(index - p, flat, profile).transform);
  const opacity = useTransform(pos, (p) => slotStyle(index - p, flat, profile).opacity);
  const zIndex = useTransform(pos, (p) => 10 - Math.round(Math.abs(index - p)));
  return (
    <m.div
      ref={slotRef}
      role="group"
      aria-roledescription={es.explore.cards.slide}
      aria-label={label}
      className={`absolute inset-y-0 left-1/2 will-change-transform ${GEOMETRY[profile].slotClass}`}
      style={{ transform, opacity, zIndex }}
    >
      {children}
    </m.div>
  );
}

/** Mouse alternative to dragging; on phones the swipe is the way, so they are hidden there. */
function Arrow({ side, label, disabled, onClick }: { side: 'left' | 'right'; label: string; disabled: boolean; onClick: () => void }) {
  return (
    <div className={`absolute top-1/2 z-20 hidden -translate-y-1/2 md:block ${side === 'left' ? 'left-3' : 'right-3'}`}>
      <IconButton
        variant="plain"
        icon={side === 'left' ? ChevronLeft : ChevronRight}
        label={label}
        tabIndex={-1}
        disabled={disabled}
        onClick={onClick}
        className="size-12 border-white/25 bg-plum-900/70 text-chalk backdrop-blur-sm hover:bg-plum-900 disabled:invisible"
      />
    </div>
  );
}
