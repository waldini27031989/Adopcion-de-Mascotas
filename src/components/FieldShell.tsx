import { CircleAlert } from 'lucide-react';
import { useId, type ReactNode } from 'react';

/** Props a control must spread to be tied to its label, help text and error. */
export interface ControlProps {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
}

/** Shared control look: 44 px high, plum border, danger border when invalid (04 §6). */
export const controlClass = (error?: string) =>
  `min-h-11 rounded-control bg-white px-3 text-base text-ink transition-colors placeholder:text-ink-soft ${
    error ? 'border-2 border-danger' : 'border-[1.5px] border-plum-300 hover:border-plum-500 focus-visible:border-plum'
  }`;

interface FieldShellProps {
  label: string;
  hint?: string;
  /** Error message; shown with icon and text, not only color (RNF-020). */
  error?: string;
  required?: boolean;
  children: (control: ControlProps) => ReactNode;
}

/** Visible label, help text and error around any single control (RNF-018). */
export function FieldShell({ label, hint, error, required, children }: FieldShellProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="font-semibold text-plum">
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy })}
      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </div>
  );
}

interface FieldMessagesProps {
  hint?: string;
  hintId: string;
  error?: string;
  errorId: string;
}

export function FieldMessages({ hint, hintId, error, errorId }: FieldMessagesProps) {
  return (
    <>
      {hint && (
        <p id={hintId} className="text-sm font-medium text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-start gap-1 text-sm font-medium text-danger">
          <CircleAlert aria-hidden size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      )}
    </>
  );
}
