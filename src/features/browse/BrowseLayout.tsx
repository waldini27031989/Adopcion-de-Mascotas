import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useLastView } from '../../hooks/useBrowseFilters';
import { hasStoredFilters } from '../../session';
import { es } from '../../i18n/es';
import { ActiveFilters, FilterTrigger } from './FilterBar';
import { pageTitleClass } from '../../components/surfaces';
import { LATERAL_ROOT } from '../../motion/viewTransition';
import { useBrowse } from './useBrowse';
import { ViewSwitcher, type ViewOption } from './ViewSwitcher';

interface BrowseLayoutProps {
  views: readonly ViewOption[];
  petPath: (petId: string) => string;
  catalogPath: string;
  requestsPath: string;
}

/** Explore frame: view switcher and filters common to the three views (RF-012), then the chosen view. */
export function BrowseLayout({ views, petPath, catalogPath, requestsPath }: BrowseLayoutProps) {
  const browse = useBrowse();
  const { pathname } = useLocation();
  const { setView } = useLastView();
  // Remember the view the tab is on, so «Explorar» comes back to it (per tab, in SessionStorage).
  useEffect(() => {
    const current = views.find((view) => view.enabled && view.to === pathname);
    if (current) setView(current.id);
  }, [pathname, views, setView]);
  // Exploration fills the height left by the bars, so its card can take the whole screen (04 §9.4).
  const exploring = views.some((view) => view.id === 'cards' && view.to === pathname);
  // The controls float over the stage, so the card takes their row; with filter chips to show they keep their own row.
  const floating = exploring && !hasStoredFilters(browse.filters);
  const sectionClass = !exploring ? 'gap-4' : floating ? 'relative flex-1 max-md:-mt-6' : 'flex-1 gap-4 max-md:-mt-3 max-md:gap-2';
  return (
    <section className={`flex flex-col ${sectionClass}`}>
      <div className={`flex flex-wrap items-center justify-between gap-3 ${floating ? 'absolute inset-x-0 top-3 z-30 md:top-4 md:px-4' : ''}`}>
        {/* The card needs the height; the view switcher already says where the user is. */}
        <h1 className={`${pageTitleClass} ${floating ? 'sr-only' : exploring ? 'max-md:sr-only' : ''}`}>{es.explore.title}</h1>
        <div className="ml-auto flex items-center gap-2">
          <FilterTrigger
            value={browse.filters}
            onChange={browse.setFilters}
            aggregations={browse.result.aggregations}
            resultCount={browse.result.total}
            floating={floating}
          />
          <ViewSwitcher views={views} floating={floating} />
        </div>
      </div>
      <ActiveFilters value={browse.filters} onChange={browse.setFilters} resultCount={browse.result.total} quietCount={floating ? 'always' : exploring ? 'phone' : undefined} />
      <div id={LATERAL_ROOT} className={exploring ? 'flex flex-1 flex-col' : undefined}>
        <Outlet context={{ ...browse, petPath, catalogPath, requestsPath }} />
      </div>
    </section>
  );
}
