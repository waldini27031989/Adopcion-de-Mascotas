import { Layers, LayoutGrid, Map, type LucideIcon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { segmentedGroupClass, segmentedItemClass } from '../../components/surfaces';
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
  return (
    <nav aria-label={es.explore.views.label}>
      <ul className={segmentedGroupClass}>
        {views.map(({ id, to, enabled }) => {
          const Icon = ICONS[id];
          const label = es.explore.views[id];
          return (
            <li key={id}>
              {enabled ? (
                <NavLink
                  to={to}
                  className={({ isActive }) => segmentedItemClass(isActive)}
                >
                  <Icon aria-hidden size={20} />
                  {label}
                </NavLink>
              ) : (
                <span aria-disabled="true" title={es.explore.views.soon} className={`${segmentedItemClass(false)} cursor-not-allowed text-ink-soft hover:bg-transparent`}>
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
