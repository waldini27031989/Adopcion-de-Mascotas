import { PawPrint, SearchX } from 'lucide-react';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { PetActions } from '../../components/PetActions';
import { PetCard } from '../../components/PetCard';
import { getZoneById } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import { useCoverPhotos } from '../../hooks/usePets';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';
import type { BrowseState } from './useBrowse';

/** Context the layout hands to the views, so the search runs once (02 §8). */
export type BrowseOutletContext = BrowseState & { petPath: (petId: string) => string };

/** Catalog of available pets as cards (RF-008). */
export function CatalogView() {
  const { result, filters, clear, petPath } = useOutletContext<BrowseOutletContext>();
  const navigate = useNavigate();
  const covers = useCoverPhotos();
  const filtered = filters.species !== null || filters.lifeStage !== null || filters.zoneId !== null;

  if (result.total === 0) {
    return filtered ? (
      <EmptyState
        icon={SearchX}
        title={es.explore.noResultsTitle}
        text={es.explore.noResultsText}
        action={<Button onClick={clear}>{es.explore.filters.clearAll}</Button>}
      />
    ) : (
      <EmptyState icon={PawPrint} title={es.explore.emptyTitle} text={es.explore.emptyText} />
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {result.hits.map((pet) => {
        const cover = covers.get(pet.id);
        const zone = getZoneById(pet.zoneId);
        return (
          <li key={pet.id}>
            <PetCard
              pet={pet}
              photo={cover ? { src: photoUrl(cover), alt: cover.alt } : null}
              zoneLabel={zone ? toTitleCase(zone.name) : ''}
              onOpen={() => navigate(petPath(pet.id))}
              actions={<PetActions petName={pet.name} />}
            />
          </li>
        );
      })}
    </ul>
  );
}
