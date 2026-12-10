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

/** Translucent group: no white fill, a hairline and a blur over the stage. */
const GLASS_GROUP = 'gap-0.5! border-white/25! bg-plum-900/35! p-0.5! shadow-none! backdrop-blur-md';
/** Compact 44 px item for the glass group: light icon, lime when selected. */
const glassItem = (active: boolean) =>
  `w-11 px-0! ${active ? 'bg-lime! text-ink!' : 'text-chalk! hover:bg-white/15!'}`;

const ICONS: Record<ViewOption['id'], LucideIcon> = { catalog: LayoutGrid, cards: Layers, map: Map };

/** Icon-only segmented control (the names are for screen readers and tooltips) to change between the three views of Explore (VD-09). Filters are kept (RF-012). */
export function ViewSwitcher({ views, floating = false }: { views: readonly ViewOption[]; /** Compact and translucent, to float over the exploration stage. */ floating?: boolean }) {
  const navigate = useAnimatedNavigate();
  const location = useLocation();
  const { attachContainer, attachIndicator } = useSlidingIndicator(location.pathname);
  return (
    <nav aria-label={es.explore.views.label}>
      <ul ref={attachContainer} className={`${segmentedGroupClass} ${floating ? GLASS_GROUP : ''}`}>
        <SlidingIndicator as="li" attachIndicator={attachIndicator} tone={floating ? 'lime' : 'plum'} />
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
                  className={({ isActive }) => `${segmentedItemClass(isActive)} ${floating ? glassItem(isActive) : ''}`}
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
