import { Outlet } from 'react-router-dom';
import { es } from '../../i18n/es';
import { FilterBar } from './FilterBar';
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
  return (
    <section className="flex flex-col gap-4">
      <h1 className={pageTitleClass}>{es.explore.title}</h1>
      <div>
        <ViewSwitcher views={views} />
      </div>
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <FilterBar
          value={browse.filters}
          onChange={browse.setFilters}
          aggregations={browse.result.aggregations}
          resultCount={browse.result.total}
        />
        <div id={LATERAL_ROOT}>
          <Outlet context={{ ...browse, petPath, catalogPath, requestsPath }} />
        </div>
      </div>
    </section>
  );
}
