import { LogOut, type LucideIcon } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState, type CSSProperties, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { es } from '../i18n/es';
import { useIsNarrow } from '../lib/useMediaQuery';
import { useSlidingIndicator } from '../motion/useSlidingIndicator';
import { AccountSheet } from './AccountSheet';
import { BottomBar } from './BottomBar';
import { SlidingIndicator } from './SlidingIndicator';
import { NoticeBadge } from './NoticeBadge';
import { BrandMark } from './BrandMark';
import { Button } from './Button';
import { TextLink } from './TextLink';

export interface NavItem {
  to: string;
  label: string;
  /** Unseen items shown next to the label. */
  badge?: number;
  /** Icon of the phone layout. */
  icon: LucideIcon;
  /** Label under the icon in the bottom bar, when the full one is too long. */
  shortLabel?: string;
  /** Phone layout: `bar` (default) is a tab, `primary` the raised middle tab, `menu` lives inside «Yo». */
  placement?: 'bar' | 'primary' | 'menu';
}

interface AppShellProps {
  userName: string;
  navLinks?: ReadonlyArray<NavItem>;
  onSignOut: () => void;
  /** Optional footer content (secondary actions). */
  footer?: ReactNode;
  /** Secondary action that also joins the «Yo» menu on phones. */
  menuFooter?: ReactNode;
  children: ReactNode;
}

/** Height of the bottom bar without the safe area; the page reserves it so nothing hides behind the bar. */
const BAR_SPACE = '5.5rem';

/**
 * Frame of every screen after access. Wide screens: plum top bar with the brand, the user of this tab,
 * sign-out and the links (04 §8.2). Phones (< 768 px): a slim top bar and the bottom bar of VD-08 with
 * the account sheet «Yo», which frees the height the two-row bar used to take (VD-23).
 */
export function AppShell({ userName, navLinks = [], onSignOut, footer, menuFooter, children }: AppShellProps) {
  const { pathname } = useLocation();
  const narrow = useIsNarrow();
  const [menuOpen, setMenuOpen] = useState(false);
  const { attachContainer, attachIndicator } = useSlidingIndicator(pathname);
  const barItems = navLinks.filter((link) => link.placement !== 'menu');
  const menuItems = navLinks.filter((link) => link.placement === 'menu');
  const showBar = narrow && navLinks.length > 0;
  // Pages that stick something to the bottom (the publish form's button) sit above the bar.
  const shellStyle = { '--bottom-bar': showBar ? 'calc(4.5rem + env(safe-area-inset-bottom))' : '0px' } as CSSProperties;
  return (
    <div className="flex min-h-screen flex-col supports-[height:100dvh]:min-h-dvh" style={shellStyle}>
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-lime focus:px-4 focus:py-2 focus:text-ink"
      >
        {es.nav.skipToContent}
      </a>
      <header className="on-dark bg-plum text-chalk shadow-card">
        <div className="mx-auto flex w-full max-w-page items-center justify-between gap-4 pad-safe-x py-3">
          <BrandMark tone="inverse" />
          {showBar ? (
            <p className="min-w-0 truncate text-sm">
              <strong>{userName}</strong>
            </p>
          ) : (
            <div className="flex items-center gap-3">
              <p className="hidden text-sm sm:block">
                {es.nav.connectedAs} <strong>{userName}</strong>
              </p>
              <Button variant="inverse" iconLeft={<LogOut aria-hidden size={20} />} onClick={onSignOut}>
                {es.nav.signOut}
              </Button>
            </div>
          )}
        </div>
        {navLinks.length > 0 && !showBar && (
          <div className="border-t border-white/10">
            <nav ref={attachContainer} aria-label={es.nav.main} className="relative mx-auto flex w-full max-w-page flex-wrap gap-1 pad-safe-x py-2">
              <SlidingIndicator attachIndicator={attachIndicator} tone="lime" />
              {navLinks.map((link) => (
                <TextLink key={link.to} to={link.to} variant="nav">
                  {link.label}
                  {link.badge ? <span className="ml-2"><NoticeBadge count={link.badge} /></span> : null}
                </TextLink>
              ))}
            </nav>
          </div>
        )}
      </header>
      <main id="contenido" className="mx-auto flex w-full max-w-page flex-1 flex-col pad-safe-x py-6">
        {children}
      </main>
      {footer && !showBar && <footer className="mx-auto w-full max-w-page pad-safe-x pb-6">{footer}</footer>}
      {showBar && <div aria-hidden style={{ height: `calc(${BAR_SPACE} + env(safe-area-inset-bottom))` }} />}
      {showBar && (
        <BottomBar
          pathname={pathname}
          items={barItems.map(({ to, label, shortLabel, icon, badge, placement }) => ({ to, label: shortLabel ?? label, icon, badge, primary: placement === 'primary' }))}
          menu={{ current: menuItems.some((link) => pathname.startsWith(link.to)), expanded: menuOpen, onOpen: () => setMenuOpen(true) }}
        />
      )}
      <AnimatePresence>
        {showBar && menuOpen && (
          <AccountSheet
            userName={userName}
            links={menuItems}
            onClose={() => setMenuOpen(false)}
            onSignOut={() => {
              setMenuOpen(false);
              onSignOut();
            }}
            footer={menuFooter ?? footer}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
