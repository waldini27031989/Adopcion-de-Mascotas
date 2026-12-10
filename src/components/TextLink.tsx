import { NavLink, type NavLinkProps } from 'react-router-dom';

type Variant = 'inline' | 'nav' | 'action' | 'ghost';

// `nav` is for the plum bar: the current page is a lime pill with bold text, not just a color (04 §8.2).
const VARIANTS: Record<Variant, string> = {
  inline: 'font-medium text-plum underline underline-offset-2 transition-colors hover:text-plum-900',
  // Link that looks like a small button, for actions that navigate.
  action: 'inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-plum px-4 font-bold text-plum transition-colors hover:border-plum-500 hover:bg-plum-100',
  ghost: 'inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-transparent px-4 font-bold text-plum transition-colors hover:bg-plum-100',
  nav: 'inline-flex min-h-11 grow items-center justify-center rounded-full px-4 text-chalk transition-colors hover:bg-plum-500 sm:grow-0 aria-[current=page]:bg-lime aria-[current=page]:font-bold aria-[current=page]:text-ink',
};

interface TextLinkProps extends Omit<NavLinkProps, 'className'> {
  variant?: Variant;
}

/** In-app link; the router marks the current page with `aria-current`. */
export function TextLink({ variant = 'inline', ...rest }: TextLinkProps) {
  return <NavLink {...rest} className={VARIANTS[variant]} />;
}
