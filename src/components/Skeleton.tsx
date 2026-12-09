type Variant = 'tarjeta' | 'fila' | 'texto';

const VARIANTS: Record<Variant, string> = {
  tarjeta: 'aspect-[4/5] w-full rounded-card',
  fila: 'h-20 w-full rounded-card',
  texto: 'h-4 w-3/4 rounded-full',
};

/** Placeholder block while content loads. Decorative: the screen announces loading itself. */
export function Skeleton({ variant = 'texto' }: { variant?: Variant }) {
  return <div aria-hidden className={`skeleton ${VARIANTS[variant]}`} />;
}
