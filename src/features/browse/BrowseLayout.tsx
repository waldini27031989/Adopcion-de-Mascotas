import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useLastView } from '../../hooks/useBrowseFilters';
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
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={pageTitleClass}>{es.explore.title}</h1>
        <div className="ml-auto flex items-center gap-2">
          <FilterTrigger
            value={browse.filters}
            onChange={browse.setFilters}
            aggregations={browse.result.aggregations}
            resultCount={browse.result.total}
          />
          <ViewSwitcher views={views} />
        </div>
      </div>
      <ActiveFilters value={browse.filters} onChange={browse.setFilters} resultCount={browse.result.total} />
      <div id={LATERAL_ROOT}>
        <Outlet context={{ ...browse, petPath, catalogPath, requestsPath }} />
      </div>
    </section>
  );
}
