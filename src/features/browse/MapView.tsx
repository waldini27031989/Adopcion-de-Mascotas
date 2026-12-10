import 'leaflet/dist/leaflet.css';
import L, { type LatLngBoundsExpression } from 'leaflet';
import { AnimatePresence } from 'motion/react';
import { useId, useMemo, useRef, useState } from 'react';
import { MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet';
import { useOutletContext } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Button } from '../../components/Button';
import { MapUnavailable } from '../../components/MapUnavailable';
import { getZoneById } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import type { PublicPet } from '../../domain/views';
import { useSession } from '../../hooks/sessionContext';
import { useFavoritePetIds } from '../../hooks/useFavorites';
import { useCoverPhotos } from '../../hooks/usePets';
import { es } from '../../i18n/es';
import { hasStoredFilters } from '../../session';
import { favoriteService, type FavoriteService } from '../../services';
import { groupByZone } from '../../services/browseService';
import type { BrowseOutletContext } from './CatalogView';
import { EmptyResults } from './EmptyResults';
import { MapZoneDialog } from './MapZoneDialog';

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

/** Summarizes how many dogs and cats are available in a zone for the marker tooltip. */
function describeZoneSpecies(pets: readonly PublicPet[]): string {
  let dogs = 0;
  let cats = 0;
  for (const pet of pets) {
    if (pet.species === 'dog') dogs += 1;
    else if (pet.species === 'cat') cats += 1;
  }
  return es.explore.map.speciesSummary(dogs, cats);
}

/** One compact line per pet (type, life stage and size) for the zone button tooltip below the map. */
function describeZonePetDetails(pets: readonly PublicPet[]): string[] {
  return pets.map((pet) =>
    es.explore.map.petBrief(
      es.species[pet.species],
      es.lifeStage[pet.lifeStage],
      pet.size ? es.size[pet.size] : undefined,
    ),
  );
}

/** The pets of the current search as one marker per zone, at the zone's representative point (RF-011, RN-014, AD-15). */
export default function MapView({ favorites = favoriteService }: { /** Replaceable in tests. */ favorites?: FavoriteService }) {
  const { result, filters, clear, petPath, catalogPath } = useOutletContext<BrowseOutletContext>();
  const navigate = useAnimatedNavigate();
  const covers = useCoverPhotos();
  const { userId } = useSession();
  const liked = useFavoritePetIds(userId ?? '');
  const groups = useMemo(() => groupByZone(result.hits, getZoneById), [result.hits]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [tooltipZoneId, setTooltipZoneId] = useState<string | null>(null);
  const tooltipPrefix = useId();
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
            scrollWheelZoom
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
              >
                <Tooltip direction="top" offset={[0, -44]} opacity={1} className="map-zone-tooltip">
                  {describeZoneSpecies(pets)}
                </Tooltip>
              </Marker>
            ))}
          </MapContainer>
        </div>
      )}

      {/* The same zones as buttons: markers are hard to reach without a pointer, and this list is the keyboard path. */}
      <ul aria-label={es.explore.map.zones} className="flex flex-wrap gap-2">
        {groups.map(({ zone, pets }) => {
          const tooltipId = `${tooltipPrefix}-${zone.id}`;
          const petLines = describeZonePetDetails(pets);
          const showTooltip = tooltipZoneId === zone.id;
          return (
            <li key={zone.id} className="relative">
              <button
                type="button"
                aria-pressed={zone.id === selected?.zone.id}
                aria-describedby={tooltipId}
                onMouseEnter={() => setTooltipZoneId(zone.id)}
                onMouseLeave={() => setTooltipZoneId((current) => (current === zone.id ? null : current))}
                onFocus={() => setTooltipZoneId(zone.id)}
                onBlur={() => setTooltipZoneId((current) => (current === zone.id ? null : current))}
                onKeyDown={(event) => {
                  if (event.key === 'Escape' && showTooltip) {
                    event.stopPropagation();
                    setTooltipZoneId(null);
                  }
                }}
                onClick={() => {
                  setTooltipZoneId(null);
                  setSelectedId(zone.id);
                }}
                className={`min-h-11 rounded-full border px-4 shadow-xs transition-colors duration-(--duration-fast) ease-out ${
                  zone.id === selected?.zone.id ? 'border-plum bg-plum-100 font-bold text-plum' : 'border-plum-300 bg-surface font-medium text-ink hover:bg-plum-50'
                }`}
              >
                {es.explore.map.zoneCount(toTitleCase(zone.name), pets.length)}
              </button>
              <span
                id={tooltipId}
                role="tooltip"
                hidden={!showTooltip}
                className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 w-max max-w-64 rounded-control border border-plum-500/40 bg-plum-900 px-3 py-1.5 text-left text-xs font-medium leading-snug text-chalk shadow-card sm:left-1/2 sm:-translate-x-1/2"
              >
                <span className="flex flex-col gap-0.5">
                  {petLines.map((line, i) => (
                    <span key={`${zone.id}-${i}`}>{line}</span>
                  ))}
                </span>
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-5 size-2 rotate-45 border-b border-r border-plum-500/40 bg-plum-900 sm:left-1/2 sm:-translate-x-1/2"
                />
              </span>
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {selected && (
          <MapZoneDialog
            key={selected.zone.id}
            zoneName={toTitleCase(selected.zone.name)}
            pets={selected.pets}
            covers={covers}
            likedIds={liked}
            onToggleLike={(petId, currentlyLiked) => {
              if (!userId) return;
              if (currentlyLiked) favorites.unlike(userId, petId);
              else favorites.like(userId, petId);
            }}
            onOpenPet={(petId) => {
              setSelectedId(null);
              navigate(petPath(petId));
            }}
            onClose={() => setSelectedId(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
