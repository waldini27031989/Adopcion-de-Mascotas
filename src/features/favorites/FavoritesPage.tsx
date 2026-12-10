import { Heart } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { PetActions } from '../../components/PetActions';
import { PetCard } from '../../components/PetCard';
import { Toast } from '../../components/Toast';
import { pageTitleClass, stagger } from '../../components/surfaces';
import { getZoneById } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import { toPublicPet } from '../../domain/views';
import { useSession } from '../../hooks/sessionContext';
import { useFavorites } from '../../hooks/useFavorites';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';
import { favoriteService, type FavoriteService } from '../../services';

interface FavoritesPageProps {
  explorePath: string;
  petPath: (petId: string) => string;
  /** Replaceable in tests. */
  service?: FavoriteService;
}

/** «Mis favoritos»: the user's marked pets; those no longer available stay, marked (RF-013, RN-016, D-13). */
export function FavoritesPage({ explorePath, petPath, service = favoriteService }: FavoritesPageProps) {
  const { userId } = useSession();
  const navigate = useAnimatedNavigate();
  const items = useFavorites(userId ?? '');
  const [removed, setRemoved] = useState<string | null>(null);

  function remove(petId: string) {
    service.unlike(userId ?? '', petId);
    setRemoved(petId);
  }

  function undo() {
    if (removed) service.like(userId ?? '', removed);
    setRemoved(null);
  }

  return (
    <section className="flex flex-col gap-4">
      <h1 className={pageTitleClass}>{es.favorites.title}</h1>
      <AnimatePresence>{removed && (
        <Toast
          tone="info"
          message={es.favorites.removed}
          action={{ label: es.favorites.undo, onClick: undo }}
          onDismiss={() => setRemoved(null)}
        />
      )}</AnimatePresence>
      {items.length === 0 ? (
        <EmptyState
          icon={Heart}
          title={es.favorites.emptyTitle}
          text={es.favorites.emptyText}
          action={<Button onClick={() => navigate(explorePath)}>{es.favorites.emptyAction}</Button>}
        />
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.map(({ pet, cover }, index) => {
            const zone = getZoneById(pet.zoneId);
            return (
              <li key={pet.id} style={stagger(index)} className={`animate-rise-in ${pet.available ? '' : 'opacity-70'}`}>
                <PetCard
                  pet={toPublicPet(pet)}
                  photo={cover ? { src: photoUrl(cover), alt: cover.alt } : null}
                  zoneLabel={zone ? toTitleCase(zone.name) : ''}
                  onOpen={() => navigate(petPath(pet.id))}
                  actions={<PetActions petName={pet.name} liked onLike={() => remove(pet.id)} />}
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
