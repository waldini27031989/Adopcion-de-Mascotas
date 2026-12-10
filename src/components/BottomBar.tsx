import { CircleUserRound, type LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { es } from '../i18n/es';
import { useSlidingIndicator } from '../motion/useSlidingIndicator';
import { NoticeBadge } from './NoticeBadge';
import { SlidingIndicator } from './SlidingIndicator';
import { bottomTabClass } from './surfaces';
import { TextLink } from './TextLink';

export interface BottomBarItem {
  to: string;
  /** Short label shown under the icon. */
  label: string;
  icon: LucideIcon;
  badge?: number;
  /** The main action: a raised round button in the middle (04 §8.2). */
  primary?: boolean;
}

interface BottomBarProps {
  items: readonly BottomBarItem[];
  /** Path used to place the moving indicator. */
  pathname: string;
  /** «Yo»: opens the account sheet. `current` is true while the open page lives inside it (e.g. Favoritos). */
  menu: { current: boolean; expanded: boolean; onOpen: () => void };
}

/** True while the on-screen keyboard covers part of the page, so the bar must not sit over the fields. */
function useKeyboardOpen(): boolean {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const check = () => setOpen(viewport.height < window.innerHeight * 0.75);
    viewport.addEventListener('resize', check);
    return () => viewport.removeEventListener('resize', check);
  }, []);
  return open;
}

/**
 * Bottom navigation for phones (VD-08): Explorar, Solicitudes, Publicar (raised, in the middle), Mis
 * mascotas and Yo. It keeps the safe area under it and hides while the keyboard is open.
 */
export function BottomBar({ items, pathname, menu }: BottomBarProps) {
  const keyboard = useKeyboardOpen();
  const { attachContainer, attachIndicator } = useSlidingIndicator(menu.current ? 'menu' : pathname);
  return (
    <nav
      aria-label={es.nav.main}
      hidden={keyboard}
      className="on-dark fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-plum shadow-overlay"
    >
      <div ref={attachContainer} className="relative mx-auto grid max-w-xl grid-flow-col auto-cols-fr items-end gap-1 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
        <SlidingIndicator attachIndicator={attachIndicator} tone="lime" />
        {items.map(({ to, label, icon: Icon, badge, primary }) =>
          primary ? (
            <TextLink key={to} to={to} variant="tab">
              <span className="-mt-7 flex size-14 items-center justify-center rounded-full border-2 border-ink bg-lime text-ink shadow-lift group-aria-[current=page]:ring-4 group-aria-[current=page]:ring-plum">
                <Icon aria-hidden size={28} />
              </span>
              <span>{label}</span>
            </TextLink>
          ) : (
            <TextLink key={to} to={to} variant="tab">
              <span className="relative">
                <Icon aria-hidden size={24} />
                {badge ? (
                  <span className="absolute -right-3 -top-2">
                    <NoticeBadge count={badge} />
                  </span>
                ) : null}
              </span>
              <span>{label}</span>
            </TextLink>
          ),
        )}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={menu.expanded}
          aria-current={menu.current ? 'page' : undefined}
          onClick={menu.onOpen}
          className={bottomTabClass}
        >
          <CircleUserRound aria-hidden size={24} />
          <span>{es.nav.me}</span>
        </button>
      </div>
    </nav>
  );
}
