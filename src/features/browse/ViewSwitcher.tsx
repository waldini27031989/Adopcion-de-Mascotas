import { Layers, LayoutGrid, Map, type LucideIcon } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { isPlainClick } from '../../motion/clicks';
import { SlidingIndicator } from '../../components/SlidingIndicator';
import { useSlidingIndicator } from '../../motion/useSlidingIndicator';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { LATERAL_ROOT } from '../../motion/viewTransition';
import { segmentedGroupClass, segmentedItemClass } from '../../components/surfaces';
import { es } from '../../i18n/es';
import type { ExploreView } from '../../session';

export interface ViewOption {
  id: ExploreView;
  to: string;
  /** Views not built yet are shown but cannot be opened. */
  enabled: boolean;
}

const ICONS: Record<ViewOption['id'], LucideIcon> = { catalog: LayoutGrid, cards: Layers, map: Map };

/** Icon-only segmented control (the names are for screen readers and tooltips) to change between the three views of Explore (VD-09). Filters are kept (RF-012). */
export function ViewSwitcher({ views }: { views: readonly ViewOption[] }) {
  const navigate = useAnimatedNavigate();
  const location = useLocation();
  const { attachContainer, attachIndicator } = useSlidingIndicator(location.pathname);
  return (
    <nav aria-label={es.explore.views.label}>
      <ul ref={attachContainer} className={segmentedGroupClass}>
        <SlidingIndicator as="li" attachIndicator={attachIndicator} tone="plum" />
        {views.map(({ id, to, enabled }, index) => {
          const Icon = ICONS[id];
          const label = es.explore.views[id];
          return (
            <li key={id}>
              {enabled ? (
                <NavLink
                  to={to}
                  onClick={(event) => {
                    if (!isPlainClick(event, {})) return;
                    // Only the view moves, sideways toward the side of the chosen option.
                    event.preventDefault();
                    const from = views.findIndex((view) => view.to === location.pathname);
                    navigate(to, { direction: index > from ? 'lateral-next' : 'lateral-prev', rootId: LATERAL_ROOT });
                  }}
                  title={label}
                  className={({ isActive }) => segmentedItemClass(isActive)}
                >
                  <Icon aria-hidden size={20} />
                  <span className="sr-only">{label}</span>
                </NavLink>
              ) : (
                <span aria-disabled="true" title={`${label}: ${es.explore.views.soon}`} className={`${segmentedItemClass(false)} cursor-not-allowed text-ink-soft hover:bg-transparent`}>
                  <Icon aria-hidden size={20} />
                  <span className="sr-only">{label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
