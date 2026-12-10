import { useOutletContext } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { PetActions } from '../../components/PetActions';
import { PetCard } from '../../components/PetCard';
import { stagger } from '../../components/surfaces';
import { getZoneById } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import { useSession } from '../../hooks/sessionContext';
import { useFavoritePetIds } from '../../hooks/useFavorites';
import { useCoverPhotos } from '../../hooks/usePets';
import { photoUrl } from '../../lib/assetUrl';
import { hasStoredFilters } from '../../session';
import { favoriteService, type FavoriteService } from '../../services';
import { EmptyResults } from './EmptyResults';
import type { BrowseState } from './useBrowse';

/** Context the layout hands to the views, so the search runs once (02 §8). */
export type BrowseOutletContext = BrowseState & {
  petPath: (petId: string) => string;
  catalogPath: string;
  requestsPath: string;
};

/** Catalog of available pets as cards (RF-008). */
export function CatalogView({ favorites = favoriteService }: { /** Replaceable in tests. */ favorites?: FavoriteService }) {
  const { result, filters, clear, petPath } = useOutletContext<BrowseOutletContext>();
  const navigate = useAnimatedNavigate();
  const covers = useCoverPhotos();
  const { userId } = useSession();
  const liked = useFavoritePetIds(userId ?? '');

  if (result.total === 0) return <EmptyResults filtered={hasStoredFilters(filters)} onClear={clear} />;

  return (
    <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
      {result.hits.map((pet, index) => {
        const cover = covers.get(pet.id);
        const zone = getZoneById(pet.zoneId);
        return (
          <li key={pet.id} style={stagger(index)} className="animate-rise-in">
            <PetCard
              pet={pet}
              photo={cover ? { src: photoUrl(cover), alt: cover.alt } : null}
              zoneLabel={zone ? toTitleCase(zone.name) : ''}
              onOpen={() => navigate(petPath(pet.id))}
              actions={
                <PetActions
                  petName={pet.name}
                  liked={liked.has(pet.id)}
                  onLike={() => favorites.toggle(userId ?? '', pet.id)}
                />
              }
            />
          </li>
        );
      })}
    </ul>
  );
}
