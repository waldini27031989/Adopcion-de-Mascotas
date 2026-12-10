import type { Ref } from 'react';

interface SlidingIndicatorProps {
  /** From `useSlidingIndicator`. */
  attachIndicator: Ref<HTMLElement>;
  tone: 'lime' | 'plum';
  /** `li` when the container is a list, so the list keeps only list items. */
  as?: 'span' | 'li';
}

const TONE = { lime: 'bg-lime', plum: 'bg-plum' } as const;

/** The moving selected background of a nav bar or segmented control (see `useSlidingIndicator`). */
export function SlidingIndicator({ attachIndicator, tone, as: Tag = 'span' }: SlidingIndicatorProps) {
  return (
    <Tag
      ref={attachIndicator as Ref<HTMLLIElement & HTMLSpanElement>}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 opacity-0 transition-[clip-path] duration-(--duration-slow) ease-(--ease-out) ${TONE[tone]}`}
    />
  );
}
