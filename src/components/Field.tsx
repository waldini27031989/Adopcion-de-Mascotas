import type { InputHTMLAttributes } from 'react';
import { controlClass, FieldShell } from './FieldShell';

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id'> {
  label: string;
  hint?: string;
  /** Error message; when set the field is marked invalid with icon, border and text (RNF-020). */
  error?: string;
}

/** Text field with visible label, help text and an error tied to the input (RNF-018). */
export function Field({ label, hint, error, required, className = '', ...rest }: FieldProps) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required}>
      {(control) => (
        <input {...rest} {...control} required={required} className={`${controlClass(error)} ${className}`} />
      )}
    </FieldShell>
  );
}
