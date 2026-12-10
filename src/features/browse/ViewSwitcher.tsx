import { Layers, LayoutGrid, Map, type LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { es } from '../../i18n/es';

export interface ViewOption {
  id: 'catalog' | 'cards' | 'map';
  to: string;
  /** Views not built yet are shown but cannot be opened. */
  enabled: boolean;
}

const ICONS: Record<ViewOption['id'], LucideIcon> = { catalog: LayoutGrid, cards: Layers, map: Map };

/** Segmented control to change between the three views of Explore (VD-09). Filters are kept (RF-012). */
export function ViewSwitcher({ views }: { views: readonly ViewOption[] }) {
  const base = 'inline-flex min-h-11 items-center gap-2 rounded-full px-4 font-medium transition-colors';
  return (
    <nav aria-label={es.explore.views.label}>
      <ul className="inline-flex gap-1 rounded-full border border-plum-300 bg-white p-1">
        {views.map(({ id, to, enabled }) => {
          const Icon = ICONS[id];
          const label = es.explore.views[id];
          return (
            <li key={id}>
              {enabled ? (
                <NavLink
                  to={to}
                  className={({ isActive }) => `${base} ${isActive ? 'bg-lime font-bold text-ink ring-2 ring-inset ring-ink' : 'text-ink hover:bg-plum-100'}`}
                >
                  <Icon aria-hidden size={20} />
                  {label}
                </NavLink>
              ) : (
                <span aria-disabled="true" title={es.explore.views.soon} className={`${base} cursor-not-allowed text-ink-soft`}>
                  <Icon aria-hidden size={20} />
                  {label}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
