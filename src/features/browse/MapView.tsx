import 'leaflet/dist/leaflet.css';
import L, { type LatLngBoundsExpression } from 'leaflet';
import { useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import { useOutletContext } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Button } from '../../components/Button';
import { MapUnavailable } from '../../components/MapUnavailable';
import { PetCard } from '../../components/PetCard';
import { getZoneById } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import { useCoverPhotos } from '../../hooks/usePets';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';
import { hasStoredFilters } from '../../session';
import { groupByZone } from '../../services/browseService';
import type { BrowseOutletContext } from './CatalogView';
import { EmptyResults } from './EmptyResults';

const CITY_CENTER: [number, number] = [-17.3935, -66.157];
const TILES = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

/** Plum drop with a Lime border and the number of pets; the selected one is Lime and larger (04 §9.5). */
function markerIcon(count: number, selected: boolean): L.DivIcon {
  const colors = selected ? 'border-plum bg-lime text-ink scale-125' : 'border-lime bg-plum text-chalk';
  return L.divIcon({
    className: '',
    // The marker box is 44 px for a finger; the drop inside stays 36 px and its tip sits on the anchor.
    iconSize: [44, 44],
    iconAnchor: [22, 47],
    html: `<span class="flex size-11 items-center justify-center"><span class="flex size-9 -rotate-45 items-center justify-center rounded-full rounded-bl-none border-2 font-bold shadow-card ${colors}"><span class="rotate-45">${count}</span></span></span>`,
  });
}

/** The pets of the current search as one marker per zone, at the zone's representative point (RF-011, RN-014, AD-15). */
export default function MapView() {
  const { result, filters, clear, petPath, catalogPath } = useOutletContext<BrowseOutletContext>();
  const navigate = useAnimatedNavigate();
  const covers = useCoverPhotos();
  const groups = useMemo(() => groupByZone(result.hits, getZoneById), [result.hits]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const tilesLoaded = useRef(false);
  // The map frames the zones that had pets when it opened; later changes do not make it jump.
  const [bounds] = useState<LatLngBoundsExpression | undefined>(() =>
    groups.length > 0 ? groups.map(({ zone }) => [zone.lat, zone.lng] as [number, number]) : undefined,
  );

  if (result.total === 0) return <EmptyResults filtered={hasStoredFilters(filters)} onClear={clear} />;

  // A zone that lost its last pet (another tab) is no longer selected.
  const selected = groups.find((group) => group.zone.id === selectedId) ?? null;

  const toCatalog = <Button onClick={() => navigate(catalogPath)}>{es.explore.map.toCatalog}</Button>;

  return (
    <div className="flex flex-col gap-3">
      <p className="rounded-control bg-plum-100 px-3 py-2 text-hint font-medium text-plum">{es.explore.map.approximate}</p>

      {failed ? (
        <MapUnavailable action={toCatalog} />
      ) : (
        <div role="region" aria-label={es.explore.map.label} className="h-96 overflow-hidden rounded-card shadow-card ring-1 ring-plum-900/5">
          <MapContainer
            center={CITY_CENTER}
            zoom={12}
            bounds={bounds}
            boundsOptions={{ padding: [40, 40], maxZoom: 14 }}
            scrollWheelZoom={false}
            className="isolate size-full"
          >
            <TileLayer
              url={TILES}
              attribution={es.explore.map.attribution}
              eventHandlers={{
                tileload: () => (tilesLoaded.current = true),
                tileerror: () => {
                  if (!tilesLoaded.current) setFailed(true);
                },
              }}
            />
            {groups.map(({ zone, pets }) => (
              <Marker
                key={zone.id}
                position={[zone.lat, zone.lng]}
                icon={markerIcon(pets.length, zone.id === selected?.zone.id)}
                title={es.explore.map.markerTitle(toTitleCase(zone.name), pets.length)}
                eventHandlers={{ click: () => setSelectedId(zone.id) }}
              />
            ))}
          </MapContainer>
        </div>
      )}

      {/* The same zones as buttons: markers are hard to reach without a pointer, and this list is the keyboard path. */}
      <ul aria-label={es.explore.map.zones} className="flex flex-wrap gap-2">
        {groups.map(({ zone, pets }) => (
          <li key={zone.id}>
            <button
              type="button"
              aria-pressed={zone.id === selected?.zone.id}
              onClick={() => setSelectedId(zone.id)}
              className={`min-h-11 rounded-full border px-4 shadow-xs transition-colors duration-(--duration-fast) ease-out ${
                zone.id === selected?.zone.id ? 'border-plum bg-plum-100 font-bold text-plum' : 'border-plum-300 bg-surface font-medium text-ink hover:bg-plum-50'
              }`}
            >
              {es.explore.map.zoneCount(toTitleCase(zone.name), pets.length)}
            </button>
          </li>
        ))}
      </ul>

      {selected && (
        <section aria-label={es.explore.map.selected(toTitleCase(selected.zone.name))} className="flex flex-col gap-2">
          <h2 className="font-display text-xl font-semibold text-plum">{es.explore.map.selected(toTitleCase(selected.zone.name))}</h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {selected.pets.map((pet) => {
              const cover = covers.get(pet.id);
              return (
                <li key={pet.id} className="flex flex-col gap-2">
                  <PetCard
                    variant="resumen"
                    pet={pet}
                    photo={cover ? { src: photoUrl(cover), alt: cover.alt } : null}
                    zoneLabel={toTitleCase(selected.zone.name)}
                    onOpen={() => navigate(petPath(pet.id))}
                  />
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
