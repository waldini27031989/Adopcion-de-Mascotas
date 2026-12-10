import { LogOut } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { es } from '../i18n/es';
import { useSlidingIndicator } from '../motion/useSlidingIndicator';
import { SlidingIndicator } from './SlidingIndicator';
import { NoticeBadge } from './NoticeBadge';
import { BrandMark } from './BrandMark';
import { Button } from './Button';
import { TextLink } from './TextLink';

interface AppShellProps {
  userName: string;
  navLinks?: ReadonlyArray<{ to: string; label: string; /** Unseen items shown next to the label. */ badge?: number }>;
  onSignOut: () => void;
  /** Optional footer content (secondary actions). */
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Frame of every screen after access: plum top bar with the brand, the user of this tab and sign-out.
 * The navigation links join the bar as their screens are built (04 §8.2).
 */
export function AppShell({ userName, navLinks = [], onSignOut, footer, children }: AppShellProps) {
  const { pathname } = useLocation();
  const { attachContainer, attachIndicator } = useSlidingIndicator(pathname);
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-lime focus:px-4 focus:py-2 focus:text-ink"
      >
        {es.nav.skipToContent}
      </a>
      <header className="on-dark bg-plum text-chalk shadow-card">
        <div className="mx-auto flex w-full max-w-page items-center justify-between gap-4 px-4 py-3 md:px-6">
          <BrandMark tone="inverse" />
          <div className="flex items-center gap-3">
            <p className="hidden text-sm sm:block">
              {es.nav.connectedAs} <strong>{userName}</strong>
            </p>
            <Button
              variant="inverse"
              iconLeft={<LogOut aria-hidden size={20} />}
              onClick={onSignOut}
            >
              {es.nav.signOut}
            </Button>
          </div>
        </div>
        {navLinks.length > 0 && (
          <div className="border-t border-white/10">
            <nav ref={attachContainer} aria-label={es.nav.main} className="relative mx-auto flex w-full max-w-page flex-wrap gap-1 px-4 py-2 md:px-6">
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
      <main id="contenido" className="mx-auto w-full max-w-page flex-1 px-4 py-6 md:px-6">
        {children}
      </main>
      {footer && <footer className="mx-auto w-full max-w-page px-4 pb-6 md:px-6">{footer}</footer>}
    </div>
  );
}
