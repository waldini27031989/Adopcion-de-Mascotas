import type { MouseEvent } from 'react';
import { NavLink, type NavLinkProps } from 'react-router-dom';
import { isPlainClick } from '../motion/clicks';
import { useAnimatedNavigate } from '../motion/useAnimatedNavigate';
import { bottomTabClass, pillClass } from './surfaces';

type Variant = 'inline' | 'back' | 'nav' | 'tab' | 'action' | 'ghost';

// `nav` is for the plum bar: the current page is a lime pill with bold text, not just a color (04 §8.2).
const VARIANTS: Record<Variant, string> = {
  inline: 'font-medium text-plum underline underline-offset-4 transition-colors duration-(--duration-fast) hover:text-plum-900',
  // «Back» link above a page: same look as `inline` with a 44 px touch area (RNF-018).
  back: 'inline-flex min-h-11 w-fit items-center font-medium text-plum underline underline-offset-4 transition-colors duration-(--duration-fast) hover:text-plum-900',
  tab: bottomTabClass,
  // Link that looks like a small button, for actions that navigate.
  action: `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 font-bold ${pillClass.secondary}`,
  ghost: `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 font-bold ${pillClass.ghost}`,
  nav: 'relative inline-flex min-h-11 grow items-center justify-center rounded-full px-4 text-chalk pressable hover:bg-white/10 sm:grow-0 aria-[current=page]:bg-lime aria-[current=page]:font-bold aria-[current=page]:text-ink',
};

interface TextLinkProps extends Omit<NavLinkProps, 'className'> {
  variant?: Variant;
}

/** In-app link; the router marks the current page with `aria-current`. */
export function TextLink({ variant = 'inline', onClick, ...rest }: TextLinkProps) {
  const navigate = useAnimatedNavigate();
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (!isPlainClick(event, rest)) return;
    // The screen change runs as a view transition; modified clicks keep the browser's own behavior.
    event.preventDefault();
    // Bar links switch between sections of the same level; the rest go deeper.
    navigate(rest.to, { replace: rest.replace, state: rest.state, direction: variant === 'nav' || variant === 'tab' ? 'section' : 'forward' });
  }
  return <NavLink {...rest} onClick={handleClick} className={VARIANTS[variant]} />;
}
