import { useLayoutEffect, useMemo, useRef, type PointerEvent } from 'react';
import { releaseVelocity } from './index';

export interface SwipeRelease {
  /** Signed travel along the axis, in px. */
  delta: number;
  /** Signed speed along the axis at release, in px/s (0 when the pointer rested or no move was tracked). */
  velocity: number;
  /** True when the gesture was tracked as a drag; false for a quick release judged by distance alone. */
  dragged: boolean;
}

export interface SwipeOptions {
  axis: 'x' | 'y';
  /** Only travel toward this sign (1 = right/down, -1 = left/up) is a swipe; the other way hands the gesture back to scrolling. */
  direction?: 1 | -1;
  /** Disabled: no gesture starts. */
  enabled?: boolean;
  /** Pixels of travel after which the gesture becomes a drag. */
  startDistance?: number;
  /** False (reduced motion): nothing is tracked while moving; a release is still judged by `discreteDistance`. */
  track?: boolean;
  /** Distance a release must cover to count as a swipe when it was not tracked as a drag. Leave out to ignore those. */
  discreteDistance?: number;
  /** Gate evaluated on pointer down, e.g. to leave buttons and a scrolled panel alone. */
  canStart?: (event: PointerEvent<HTMLElement>) => boolean;
  onStart?: () => void;
  /** The movement became a drag (axis and direction confirmed). */
  onActivate?: () => void;
  /** Each tracked move, with the signed travel since the pointer went down. */
  onDrag?: (delta: number) => void;
  onRelease: (release: SwipeRelease) => void;
  /** The browser took the pointer (it started to scroll) after the drag had begun. */
  onCancel?: () => void;
}

interface Gesture {
  start: number;
  startCross: number;
  samples: Array<[number, number]>;
  active: boolean;
  /** Intent turned out to be something else (scroll, other direction): ignore until release. */
  abandoned: boolean;
}

const MAX_SAMPLES = 6;

/**
 * One swipe along one axis, shared by the carousel and the bottom sheet (VD-23). It reads intent
 * (axis and direction), turns a move into a drag only past `startDistance`, captures the pointer then
 * and measures release speed. A move that is mostly across the axis, or toward the wrong side, is
 * given back to the browser so scrolling is never blocked. The owner keeps its own thresholds and
 * resistance. Spread the returned handlers on the element.
 */
export function useSwipe(options: SwipeOptions) {
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  const gesture = useRef<Gesture | null>(null);

  return useMemo(() => {
    const point = (event: PointerEvent<HTMLElement>, axis: 'x' | 'y') => (axis === 'x' ? event.clientX : event.clientY) || 0;
    const cross = (event: PointerEvent<HTMLElement>, axis: 'x' | 'y') => point(event, axis === 'x' ? 'y' : 'x');

    function onPointerDown(event: PointerEvent<HTMLElement>) {
      const o = latest.current;
      if (o.enabled === false || event.button > 0 || (o.canStart && !o.canStart(event))) return;
      gesture.current = {
        start: point(event, o.axis),
        startCross: cross(event, o.axis),
        samples: [[event.timeStamp, point(event, o.axis)]],
        active: false,
        abandoned: false,
      };
      o.onStart?.();
    }

    function onPointerMove(event: PointerEvent<HTMLElement>) {
      const g = gesture.current;
      const o = latest.current;
      if (!g || g.abandoned || o.track === false) return;
      const position = point(event, o.axis);
      const delta = position - g.start;
      if (!g.active) {
        const across = cross(event, o.axis) - g.startCross;
        const distance = o.startDistance ?? 6;
        if (Math.max(Math.abs(delta), Math.abs(across)) < distance) return;
        if (Math.abs(across) > Math.abs(delta) || (o.direction && Math.sign(delta) !== o.direction)) {
          g.abandoned = true;
          return;
        }
        g.active = true;
        event.currentTarget.setPointerCapture?.(event.pointerId);
        o.onActivate?.();
      }
      g.samples.push([event.timeStamp, position]);
      if (g.samples.length > MAX_SAMPLES) g.samples.shift();
      o.onDrag?.(delta);
    }

    function onPointerUp(event: PointerEvent<HTMLElement>) {
      const g = gesture.current;
      gesture.current = null;
      const o = latest.current;
      if (!g || g.abandoned) return;
      const delta = point(event, o.axis) - g.start;
      if (g.active) {
        o.onRelease({ delta, velocity: releaseVelocity(g.samples, event.timeStamp), dragged: true });
        return;
      }
      // No move was tracked (a quick flick, reduced motion or a synthetic release): judge by distance alone.
      if (o.discreteDistance === undefined || Math.abs(delta) < o.discreteDistance) return;
      if (o.direction && Math.sign(delta) !== o.direction) return;
      o.onRelease({ delta, velocity: 0, dragged: false });
    }

    function onPointerCancel() {
      const g = gesture.current;
      gesture.current = null;
      if (g?.active) latest.current.onCancel?.();
    }

    return {
      handlers: { onPointerDown, onPointerMove, onPointerUp, onPointerCancel },
      /** True while a drag is being tracked. */
      isDragging: () => gesture.current?.active === true,
    };
  }, []);
}
