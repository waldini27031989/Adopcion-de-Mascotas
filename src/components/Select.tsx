import { ChevronDown } from 'lucide-react';
import type { SelectHTMLAttributes } from 'react';
import { controlClass, FieldShell } from './FieldShell';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'id' | 'children'> {
  label: string;
  options: SelectOption[];
  /** Text of the empty first option, when the field may stay unanswered. */
  placeholder?: string;
  hint?: string;
  error?: string;
}

/** Native select (best on touch screens) with the shared label, hint and error pattern. */
export function Select({ label, options, placeholder, hint, error, required, className = '', ...rest }: SelectProps) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required}>
      {(control) => (
        <div className="relative">
          <select
            {...rest}
            {...control}
            required={required}
            className={`${controlClass(error)} w-full appearance-none pr-10 ${className}`}
          >
            {placeholder !== undefined && <option value="">{placeholder}</option>}
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden size={20} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-plum" />
        </div>
      )}
    </FieldShell>
  );
}
