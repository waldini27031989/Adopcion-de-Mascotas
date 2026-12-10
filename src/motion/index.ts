import { useReducedMotion } from 'motion/react';

/**
 * Shared motion constants (VD-21). CSS tokens in `index.css` cover the stylesheet side;
 * these springs are their JS counterpart so every component settles the same way.
 */
export const springs = {
  /** Cards and carousels: quick, with a hint of overshoot. */
  card: { type: 'spring', stiffness: 260, damping: 28, mass: 1 },
  /** Sheets and dialogs entering. */
  sheet: { type: 'spring', stiffness: 380, damping: 36, mass: 1 },
} as const;

/** Duration of an exit, in seconds (mirrors `--duration-exit`). */
export const EXIT_SECONDS = 0.2;
/** Duration of a plain fade, in seconds (mirrors `--duration-base`). */
export const FADE_SECONDS = 0.18;

/** Reactive `prefers-reduced-motion`; false where `matchMedia` does not exist (tests). */
export function useReducedMotionPreference(): boolean {
  return useReducedMotion() ?? false;
}

/**
 * Pointer speed at release in px/s, from the last few samples. A pointer that rested before
 * letting go has no speed, however fast it moved earlier.
 */
export function releaseVelocity(samples: ReadonlyArray<[number, number]>, releasedAt: number): number {
  const first = samples[0];
  const last = samples[samples.length - 1];
  if (!first || !last || releasedAt - last[0] > 80) return 0;
  return ((last[1] - first[1]) / Math.max(1, last[0] - first[0])) * 1000;
}
