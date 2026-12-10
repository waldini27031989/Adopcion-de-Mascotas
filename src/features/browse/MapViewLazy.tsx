import { Component, lazy, Suspense, type ReactNode } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Button } from '../../components/Button';
import { MapUnavailable } from '../../components/MapUnavailable';
import { Skeleton } from '../../components/Skeleton';
import { es } from '../../i18n/es';
import type { BrowseOutletContext } from './CatalogView';

// The map library is heavy and only this view needs it, so it loads when the view opens (AD-15, RNF-011).
const MapView = lazy(() => import('./MapView'));

/** Catches a failed download of the map code so the other views keep working (RNF-011). */
class MapBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/** Route element of the map view: loads the map on demand and never breaks the page if it cannot. */
export function MapViewLazy() {
  const { catalogPath } = useOutletContext<BrowseOutletContext>();
  const navigate = useAnimatedNavigate();
  const toCatalog = <Button onClick={() => navigate(catalogPath)}>{es.explore.map.toCatalog}</Button>;
  return (
    <MapBoundary fallback={<MapUnavailable action={toCatalog} />}>
      <Suspense
        fallback={
          <div role="status" className="flex flex-col gap-3">
            <span className="sr-only">{es.explore.map.loading}</span>
            <Skeleton variant="tarjeta" />
          </div>
        }
      >
        <MapView />
      </Suspense>
    </MapBoundary>
  );
}
