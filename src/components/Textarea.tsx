import type { TextareaHTMLAttributes } from 'react';
import { controlClass, FieldShell } from './FieldShell';

interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  label: string;
  hint?: string;
  error?: string;
}

/** Multi-line text with the same label, hint and error pattern as `Field`. */
export function Textarea({ label, hint, error, required, className = '', ...rest }: TextareaProps) {
  return (
    <FieldShell label={label} hint={hint} error={error} required={required}>
      {(control) => (
        <textarea
          rows={4}
          {...rest}
          {...control}
          required={required}
          className={`${controlClass(error)} py-2 ${className}`}
        />
      )}
    </FieldShell>
  );
}
