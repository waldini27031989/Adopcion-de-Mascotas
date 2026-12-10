import { Heart, X, type LucideIcon } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'like' | 'pass' | 'plain';

const VARIANTS: Record<Variant, { box: string; icon?: LucideIcon }> = {
  like: { box: 'size-14 border-2 border-plum bg-surface text-plum shadow-xs hover:border-ink hover:bg-lime active:scale-95', icon: Heart },
  pass: { box: 'size-14 border-2 border-plum bg-surface text-plum shadow-xs hover:bg-plum hover:text-chalk active:scale-95', icon: X },
  plain: { box: 'size-11 border-2 border-transparent text-plum pressable hover:bg-plum-100' },
};

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> {
  /** Accessible name; required because the button has no visible text. */
  label: string;
  variant?: Variant;
  /** Replaces the default icon of the variant (required for `plain`). */
  icon?: LucideIcon;
  /** Toggle state, e.g. a liked pet. */
  pressed?: boolean;
}

/** Icon-only action at least 44 px wide (RNF-018). The liked heart is filled and bounces once (04 §6). */
export function IconButton({ label, variant = 'plain', icon, pressed, className = '', ...rest }: IconButtonProps) {
  const { box, icon: defaultIcon } = VARIANTS[variant];
  const Icon = icon ?? defaultIcon;
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      {...rest}
      className={`inline-flex shrink-0 items-center justify-center rounded-full transition-[transform,background-color,border-color,color] duration-(--duration-fast) ease-out disabled:cursor-not-allowed disabled:opacity-50 ${box} ${className}`}
    >
      {Icon && (
        <Icon
          aria-hidden
          size={24}
          className={pressed ? 'animate-heart-pop fill-plum' : undefined}
        />
      )}
    </button>
  );
}
