import { NavLink, type NavLinkProps } from 'react-router-dom';

type Variant = 'inline' | 'nav';

// `nav` is for the plum bar: the current page is a lime pill with bold text, not just a color (04 §8.2).
const VARIANTS: Record<Variant, string> = {
  inline: 'font-medium text-plum underline underline-offset-2 hover:text-plum-900',
  nav: 'inline-flex min-h-11 items-center rounded-full px-4 text-chalk hover:bg-plum-500 aria-[current=page]:bg-lime aria-[current=page]:font-bold aria-[current=page]:text-ink',
};

interface TextLinkProps extends Omit<NavLinkProps, 'className'> {
  variant?: Variant;
}

/** In-app link; the router marks the current page with `aria-current`. */
export function TextLink({ variant = 'inline', ...rest }: TextLinkProps) {
  return <NavLink {...rest} className={VARIANTS[variant]} />;
}
