import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';
import { pillClass } from './surfaces';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse';

// Primary: lime fill + full ink border (VD-15). Min height 44 px for touch (RNF-018).
const VARIANTS: Record<Variant, string> = {
  primary: 'border-2 border-ink bg-lime text-ink shadow-press hover:-translate-y-px hover:bg-lime-600 hover:shadow-card active:translate-y-px active:shadow-none',
  secondary: pillClass.secondary,
  ghost: pillClass.ghost,
  // For plum surfaces such as the top bar: a quiet outline that brightens on hover.
  inverse: 'border-2 border-white/25 bg-transparent text-chalk hover:border-chalk/70 hover:bg-white/10',
  danger: 'border-2 border-danger bg-danger text-white shadow-press hover:bg-danger/90 active:translate-y-px active:shadow-none',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  /** Shows a spinner and blocks further clicks (avoids double submits). */
  loading?: boolean;
  iconLeft?: ReactNode;
  /** Lets a parent move focus to the button (React 19 passes `ref` as a prop). */
  ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'primary',
  loading = false,
  iconLeft,
  disabled,
  className = '',
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  const blocked = disabled || loading;
  return (
    <button
      type={type}
      aria-disabled={blocked || undefined}
      onClick={blocked ? undefined : rest.onClick}
      {...rest}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-bold transition-[transform,box-shadow,background-color,border-color,color] duration-(--duration-fast) ease-out active:scale-[0.97] aria-disabled:translate-y-0 aria-disabled:scale-100 aria-disabled:cursor-not-allowed aria-disabled:shadow-none aria-disabled:border-chalk-300 aria-disabled:bg-chalk-200 aria-disabled:text-ink-soft ${VARIANTS[variant]} ${className}`}
    >
      {loading ? <LoaderCircle aria-hidden size={20} className="animate-spin" /> : iconLeft}
      {children}
    </button>
  );
}
