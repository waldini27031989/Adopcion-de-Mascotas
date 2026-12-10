import { Check } from 'lucide-react';
import { useId } from 'react';
import { FieldMessages } from './FieldShell';

export interface ChipOption {
  value: string;
  label: string;
  /** Softer look for an option that is still valid but leads nowhere, e.g. a filter with no results. */
  muted?: boolean;
}

interface RadioChipsProps {
  label: string;
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  error?: string;
  required?: boolean;
}

/** One-of-few choice shown as chips; native radios underneath keep keyboard and screen readers working. */
export function RadioChips({ label, options, value, onChange, hint, error, required }: RadioChipsProps) {
  const name = useId();
  const hintId = `${name}-hint`;
  const errorId = `${name}-error`;
  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <fieldset
      aria-describedby={describedBy}
      aria-invalid={error ? true : undefined}
      className="flex flex-col gap-1"
    >
      <legend className="mb-1.5 font-semibold text-plum">
        {label}
        {required && <span aria-hidden> *</span>}
      </legend>
      <div className="flex flex-wrap gap-2.5">
        {options.map((option) => (
          <label key={option.value} className="group relative">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span className={`inline-flex min-h-11 cursor-pointer items-center rounded-full border border-plum-300 bg-surface px-4 font-medium shadow-xs transition-[color,background-color,border-color,transform] duration-(--duration-fast) ease-out active:scale-95 hover:border-plum-500 hover:bg-plum-50 ${option.muted ? 'text-ink-soft' : 'text-ink'} peer-checked:border-plum peer-checked:bg-plum-100 peer-checked:font-bold peer-checked:text-plum peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-plum`}>
              {/* The check grows in when selected, so selection is shown by more than color (RNF-020). */}
              <Check aria-hidden className="w-0 overflow-hidden opacity-0 transition-[width,opacity,margin] duration-(--duration-fast) ease-out group-has-checked:mr-1.5 group-has-checked:w-4 group-has-checked:opacity-100" size={16} strokeWidth={3} />
              {option.label}
            </span>
          </label>
        ))}
      </div>
      <FieldMessages hint={hint} hintId={hintId} error={error} errorId={errorId} />
    </fieldset>
  );
}
