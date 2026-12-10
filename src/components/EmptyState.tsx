import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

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
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-card border border-chalk-300 bg-white px-6 py-10 text-center shadow-card">
      <span className="flex size-16 items-center justify-center rounded-full bg-lime text-plum">
        <Icon aria-hidden size={32} />
      </span>
      <h2 className="font-display text-2xl font-semibold text-plum">{title}</h2>
      <p className="text-ink-soft">{text}</p>
      {action}
    </div>
  );
}
