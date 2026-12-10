import { MapPin, PawPrint } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { ContactCard } from '../../components/ContactCard';
import { EmptyState } from '../../components/EmptyState';
import { PetActions } from '../../components/PetActions';
import { PhotoGallery } from '../../components/PhotoGallery';
import { Toast } from '../../components/Toast';
import { StatusBadge } from '../../components/StatusBadge';
import { TextLink } from '../../components/TextLink';
import { pageTitleClass } from '../../components/surfaces';
import { getZoneById } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import type { TriState } from '../../domain/types';
import type { PublicPet } from '../../domain/views';
import { useSession } from '../../hooks/sessionContext';
import { useFavoritePetIds } from '../../hooks/useFavorites';
import { usePetDetail } from '../../hooks/usePets';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';
import { SHARED_TITLE } from '../../motion/viewTransition';
import { adoptionService, favoriteService, type AdoptionService, type FavoriteService } from '../../services';
import { RequestDialog } from '../requests/RequestDialog';

interface PetDetailPageProps {
  /** Where «back» goes and where a missing pet sends the user. */
  /** Where «Volver a explorar» goes: the Explore view the tab was last on. */
  explorePath: string;
  /** Replaceable in tests. */
  service?: AdoptionService;
  favorites?: FavoriteService;
}

type TraitKey = keyof typeof es.petDetail.traits;

/** Optional data the owner filled in (RF-009: "los opcionales informados"). */
function traits(pet: PublicPet): Array<{ key: TraitKey; value: string }> {
  const list: Array<{ key: TraitKey; value: string | null }> = [
    { key: 'size', value: pet.size ? es.size[pet.size] : null },
    ...(['vaccinated', 'sterilized', 'goodWithKids', 'goodWithPets'] as const).map((key) => ({
      key,
      value: pet[key] ? es.triState[pet[key] as TriState] : null,
    })),
  ];
  return list.filter((item): item is { key: TraitKey; value: string } => item.value !== null);
}

/** Full profile of one pet with its photos, data, request state and the contact when allowed (RF-009). */
export function PetDetailPage({ explorePath, service = adoptionService, favorites = favoriteService }: PetDetailPageProps) {
  const { id } = useParams();
  const navigate = useAnimatedNavigate();
  const { userId } = useSession();
  const detail = usePetDetail(id, userId ?? '');
  const liked = useFavoritePetIds(userId ?? '');
  const [asking, setAsking] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);

  if (!detail) {
    return (
      <EmptyState
        icon={PawPrint}
        title={es.petDetail.notFoundTitle}
        text={es.petDetail.notFoundText}
        action={<Button onClick={() => navigate(explorePath)}>{es.petDetail.notFoundAction}</Button>}
      />
    );
  }

  const { view, photos, ownerName, myRequest } = detail;
  const pet = view.pet;
  const zone = getZoneById(pet.zoneId);
  const canRequest = view.access === 'locked' && pet.available && !myRequest;

  function confirmRequest(message: string) {
    const result = service.request(userId ?? '', pet.id, message);
    setAsking(false);
    if (result.ok) {
      setRefusal(null);
      setSent(es.adopt.sent(ownerName));
    } else {
      // The view already shows the current state (live data), so only the reason is added.
      setSent(null);
      setRefusal(es.adopt.refusal[result.reason]);
    }
  }

  const summary = es.ui.petSummary(es.species[pet.species], es.lifeStage[pet.lifeStage], es.sex[pet.sex]);

  return (
    <article className="flex flex-col gap-6">
      <TextLink to={explorePath} variant="back">← {es.petDetail.back}</TextLink>
      {!pet.available && <Banner tone="warning">{es.petDetail.unavailable}</Banner>}
      <AnimatePresence>{sent && <Toast tone="exito" message={sent} onDismiss={() => setSent(null)} />}</AnimatePresence>
      {refusal && (
        <Banner tone="error" onDismiss={() => setRefusal(null)} dismissLabel={es.adopt.dismissError}>
          {refusal}
        </Banner>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-6">
          <PhotoGallery photos={photos.map((photo) => ({ src: photoUrl(photo), alt: photo.alt }))} />
          <section className="flex flex-col gap-2">
            <h2 className="font-display text-2xl font-semibold text-plum">{es.petDetail.about(pet.name)}</h2>
            <p className="whitespace-pre-line">{pet.description}</p>
          </section>
          {traits(pet).length > 0 && (
            <section className="flex flex-col gap-2">
              <h2 className="font-display text-2xl font-semibold text-plum">{es.petDetail.details}</h2>
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:max-w-md">
                {traits(pet).map(({ key, value }) => (
                  <div key={key} className="contents">
                    <dt className="text-ink-soft">{es.petDetail.traits[key]}</dt>
                    <dd className="font-bold">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4">
          <header className="flex flex-col gap-2">
            <h1 className={pageTitleClass} style={{ viewTransitionName: SHARED_TITLE }}>
              {pet.name}
            </h1>
            <p className="font-medium">{summary}</p>
            <p className="flex items-center gap-1 text-ink-soft">
              <MapPin aria-hidden size={18} />
              {zone ? toTitleCase(zone.name) : ''}
            </p>
            <div className="flex items-center gap-3">
              <StatusBadge status={pet.available ? 'available' : 'unavailable'} />
              {view.access !== 'owner' && (
                <PetActions
                  petName={pet.name}
                  liked={liked.has(pet.id)}
                  onLike={() => favorites.toggle(userId ?? '', pet.id)}
                />
              )}
            </div>
          </header>

          {canRequest && <Button onClick={() => setAsking(true)}>{es.adopt.action}</Button>}
          {view.access === 'owner' && <p className="font-medium">{es.petDetail.yourPet}</p>}
          {myRequest && (
            <div className="flex flex-col gap-2">
              <div>
                <StatusBadge status={myRequest.status} />
              </div>
              <p>{es.petDetail.request[myRequest.status]}</p>
            </div>
          )}

          <section className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-semibold text-plum">{es.petDetail.owner}</h2>
            <p>{es.petDetail.ownerLine(ownerName)}</p>
            {view.access === 'locked' ? (
              <ContactCard state="locked" ownerName={ownerName} />
            ) : (
              <ContactCard state={view.access === 'owner' ? 'own' : 'visible'} contact={view.pet.contact} />
            )}
          </section>
        </aside>
      </div>
      <AnimatePresence>{asking && (
        <RequestDialog petName={pet.name} ownerName={ownerName} onConfirm={confirmRequest} onCancel={() => setAsking(false)} />
      )}</AnimatePresence>
    </article>
  );
}
