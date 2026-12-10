import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { cardClass } from './surfaces';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  text: string;
  /** What the person can do next, usually a `Button`. */
  action?: ReactNode;
}

/** Empty list or no results: says what happened and offers the next step (RNF-017). */
export function EmptyState({ icon: Icon, title, text, action }: EmptyStateProps) {
  return (
    <div className={`animate-rise-in flex max-w-xl flex-col items-center gap-3 px-6 py-12 text-center ${cardClass}`}>
      <span className="flex size-16 items-center justify-center rounded-full bg-lime text-plum">
        <Icon aria-hidden size={32} />
      </span>
      <h2 className="font-display text-2xl font-semibold tracking-tight text-plum">{title}</h2>
      <p className="text-ink-soft">{text}</p>
      {action}
    </div>
  );
}
