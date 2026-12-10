import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode, Ref } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse';

// Primary: lime fill + full ink border (VD-15). Min height 44 px for touch (RNF-018).
const VARIANTS: Record<Variant, string> = {
  primary: 'border-2 border-ink bg-lime text-ink shadow-card hover:-translate-y-px hover:bg-lime-600 hover:shadow-lift active:shadow-none',
  secondary: 'border-2 border-plum bg-transparent text-plum hover:border-plum-500 hover:bg-plum-100',
  ghost: 'border-2 border-transparent bg-transparent text-plum hover:bg-plum-100',
  // For plum surfaces such as the top bar.
  inverse: 'border-2 border-chalk bg-transparent text-chalk hover:bg-plum-500',
  danger: 'border-2 border-danger bg-danger text-white hover:bg-danger/90',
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
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 font-bold transition-[transform,box-shadow,background-color,border-color] duration-150 ease-out active:translate-y-0.5 aria-disabled:translate-y-0 aria-disabled:cursor-not-allowed aria-disabled:shadow-none aria-disabled:border-chalk-300 aria-disabled:bg-chalk-200 aria-disabled:text-ink-soft ${VARIANTS[variant]} ${className}`}
    >
      {loading ? <LoaderCircle aria-hidden size={20} className="animate-spin" /> : iconLeft}
      {children}
    </button>
  );
}
