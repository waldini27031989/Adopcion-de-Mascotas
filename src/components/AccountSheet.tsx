import { LogOut, type LucideIcon } from 'lucide-react';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { TextLink } from './TextLink';
import { es } from '../i18n/es';
import type { ReactNode } from 'react';

interface AccountSheetProps {
  userName: string;
  /** Secondary destinations that do not fit the bottom bar, e.g. Favoritos. */
  links: ReadonlyArray<{ to: string; label: string; icon: LucideIcon }>;
  onSignOut: () => void;
  onClose: () => void;
  /** Extra secondary action, e.g. restoring the demo data. */
  footer?: ReactNode;
}

/** «Yo» menu of the phone layout: a bottom sheet with Favoritos, who is connected, sign-out and restore (04 §8.2). */
export function AccountSheet({ userName, links, onSignOut, onClose, footer }: AccountSheetProps) {
  return (
    <Dialog title={es.nav.me} closeLabel={es.nav.closeMenu} onClose={onClose} variant="sheet" dismissOnOutside>
      <div className="flex flex-col gap-4">
        <p>
          {es.nav.connectedAs} <strong>{userName}</strong>
        </p>
        {links.length > 0 && (
          <ul className="flex flex-col gap-2">
            {links.map(({ icon: Icon, ...link }) => (
              <li key={link.to} className="flex flex-col">
                <TextLink to={link.to} variant="action" onClick={onClose}>
                  <Icon aria-hidden size={20} />
                  {link.label}
                </TextLink>
              </li>
            ))}
          </ul>
        )}
        <Button variant="secondary" iconLeft={<LogOut aria-hidden size={20} />} onClick={onSignOut}>
          {es.nav.signOut}
        </Button>
        {footer && <div className="flex justify-center border-t border-chalk-200 pt-2">{footer}</div>}
      </div>
    </Dialog>
  );
}
