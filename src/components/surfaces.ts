import type { CSSProperties } from 'react';

/** Page title shared by every screen (04 §4: h1). */
export const pageTitleClass = 'font-display text-3xl font-extrabold tracking-tight text-plum md:text-4xl';

/** Resting card: white surface, tinted shadow and a hairline ring instead of a solid border (VD-20). */
export const cardClass = 'rounded-card bg-surface shadow-card ring-1 ring-plum-900/5';

/** Card that reacts to the pointer; pair with `cardClass`. */
export const cardLiftClass =
  'transition-[box-shadow,transform] duration-(--duration-base) ease-out hover:-translate-y-0.5 hover:shadow-lift active:translate-y-0 active:scale-[0.985]';

/** Pill container of a segmented control (view switcher, request filters, request tabs). */
export const segmentedGroupClass = 'relative inline-flex gap-1 rounded-full border border-plum-300 bg-surface p-1 shadow-xs';

/** One option of a segmented control: the selected one is solid plum with bold text, never lime (VD-19). */
export const segmentedItemClass = (active: boolean, stacked = false) =>
  `relative inline-flex min-h-11 items-center justify-center rounded-full transition-[color,background-color,transform] duration-(--duration-fast) ease-out active:scale-95 ${
    // `stacked`: icon over label on narrow screens so three options fit in 360 px (RNF-021).
    stacked ? 'flex-col gap-0.5 px-3 py-1.5 text-sm sm:flex-row sm:gap-2 sm:px-4 sm:py-0 sm:text-base' : 'gap-2 px-4'
  } ${active ? 'bg-plum font-bold text-chalk' : 'font-medium text-ink hover:bg-plum-100'}`;

/** Shared look of the outlined and ghost pills, used by `Button` and by links that look like buttons. */
export const pillClass = {
  secondary:
    'border-2 border-plum bg-transparent text-plum hover:bg-plum-100 transition-colors duration-(--duration-fast) ease-out',
  ghost:
    'border-2 border-transparent bg-transparent text-plum hover:bg-plum-100 transition-colors duration-(--duration-fast) ease-out',
} as const;

/** Entry order of a list item: cards rise one after another, capped so long lists do not lag behind. */
export const stagger = (index: number): CSSProperties => ({ ['--i' as string]: Math.min(index, 8) });

/** One tab of the bottom bar (04 §8.2): icon over label, a lime pill when current. */
export const bottomTabClass =
  'group relative flex min-h-14 flex-col items-center justify-end gap-0.5 rounded-full px-1 pb-1.5 text-xs font-medium text-chalk pressable aria-[current=page]:bg-lime aria-[current=page]:font-bold aria-[current=page]:text-ink';
