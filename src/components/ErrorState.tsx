import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { pageTitleClass } from './surfaces';

interface ErrorStateProps {
  title: string;
  text: string;
  action?: ReactNode;
}

/** Recoverable failure: says what happened and offers a way out (RNF-017). */
export function ErrorState({ title, text, action }: ErrorStateProps) {
  return (
    <div role="alert" className="mx-auto flex max-w-md flex-col items-center gap-4 p-8 text-center">
      <CircleAlert aria-hidden size={48} className="text-danger" />
      <h1 className={pageTitleClass}>{title}</h1>
      <p className="text-ink-soft">{text}</p>
      {action}
    </div>
  );
}
