import type { InputHTMLAttributes } from 'react';

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'onChange'> {
  label: string;
  onChange: (checked: boolean) => void;
}

/** On/off setting. A native checkbox with role `switch`, so it keeps keyboard and form behavior. */
export function Switch({ label, checked, onChange, className = '', ...rest }: SwitchProps) {
  return (
    <label className={`inline-flex min-h-11 cursor-pointer items-center gap-3 font-bold ${className}`}>
      <input
        {...rest}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className="relative h-7 w-12 shrink-0 rounded-full border-2 border-plum bg-surface shadow-xs transition-colors duration-(--duration-base) ease-out after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-plum after:shadow-xs after:transition-transform after:duration-(--duration-enter) after:ease-(--ease-spring) peer-checked:bg-plum peer-checked:after:translate-x-5 peer-checked:after:bg-lime peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-plum"
      />
      {label}
    </label>
  );
}
