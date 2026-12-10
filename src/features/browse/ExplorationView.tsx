import { PawPrint } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState, type KeyboardEvent } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { CoverFlow } from '../../components/CoverFlow';
import { EmptyState } from '../../components/EmptyState';
import { PetActions } from '../../components/PetActions';
import { PetCard } from '../../components/PetCard';
import { Toast } from '../../components/Toast';
import { getZoneById } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import { useSession } from '../../hooks/sessionContext';
import { usePassedPets } from '../../hooks/useBrowseFilters';
import { useFavoritePetIds } from '../../hooks/useFavorites';
import { useRequestedPetIds } from '../../hooks/useNotices';
import { useAllPets, useCoverPhotos } from '../../hooks/usePets';
import { usePersistenceValue } from '../../hooks/persistenceContext';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';
import { adoptionService, favoriteService, type AdoptionService, type FavoriteService } from '../../services';
import { explorationQueue } from '../../services/browseService';
import { hasStoredFilters } from '../../session';
import { RequestDialog } from '../requests/RequestDialog';
import type { BrowseOutletContext } from './CatalogView';

interface ExplorationViewProps {
  /** Replaceable in tests. */
  favorites?: FavoriteService;
  adoption?: AdoptionService;
}

// The first-use hint shows once per page load, which is once per tab session (VD-14).
let helpShown = false;

/** Exploration: the queue of pets in a Cover Flow, decided one by one (RF-010, RN-017, D-31). */
export function ExplorationView({ favorites = favoriteService, adoption = adoptionService }: ExplorationViewProps) {
  const { result, filters, clear, petPath, catalogPath, requestsPath } = useOutletContext<BrowseOutletContext>();
  const navigate = useAnimatedNavigate();
  const userId = useSession().userId ?? '';
  const { passed, pass } = usePassedPets();
  const liked = useFavoritePetIds(userId);
  const requested = useRequestedPetIds(userId);
  const covers = useCoverPhotos();
  const allPets = useAllPets();
  const users = usePersistenceValue((db) => db.users.get());

  const queue = explorationQueue(result.hits, { passed, favorites: liked, requested });
  const [index, setIndex] = useState(0);
  const [asking, setAsking] = useState(false);
  const [toast, setToast] = useState<{ message: string; viewRequests?: boolean } | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [help, setHelp] = useState(!helpShown);
  // Last pet shown at the front: if it disappears because it became unavailable, it is announced (04 §9.4).
  const [front, setFront] = useState<{ id: string; name: string } | null>(null);
  const [announcement, setAnnouncement] = useState<string | null>(null);

  const current = Math.min(index, Math.max(queue.length - 1, 0));
  const active = queue[current];

  if (active && front?.id !== active.id) setFront({ id: active.id, name: active.name });
  if (front && !queue.some((pet) => pet.id === front.id) && allPets.find((p) => p.id === front.id)?.available === false) {
    setAnnouncement(es.explore.cards.unavailableNow(front.name));
    setFront(active ? { id: active.id, name: active.name } : null);
  }

  const filtered = hasStoredFilters(filters);

  function move(next: number) {
    helpShown = true;
    setHelp(false);
    setIndex(next);
  }

  function handlePass() {
    if (!active) return;
    pass(active.id);
    setToast(null);
  }

  function handleLike() {
    if (!active) return;
    const outcome = favorites.like(userId, active.id);
    if (outcome.ok) setToast({ message: es.explore.cards.saved });
    else setRefusal(es.favorites.refusal[outcome.reason]);
  }

  function confirmRequest(message: string) {
    if (!active) return;
    const owner = users.find((u) => u.id === active.ownerId)?.name ?? '';
    const outcome = adoption.request(userId, active.id, message);
    setAsking(false);
    if (outcome.ok) {
      setRefusal(null);
      setToast({ message: es.adopt.sent(owner), viewRequests: true });
    } else {
      setToast(null);
      setRefusal(es.adopt.refusal[outcome.reason]);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (!active || event.target !== event.currentTarget) return;
    const key = event.key.toLowerCase();
    if (key === 'p') handlePass();
    else if (key === 'l') handleLike();
    else if (key === 'enter') navigate(petPath(active.id));
  }

  if (queue.length === 0) {
    return (
      <EmptyState
        icon={PawPrint}
        title={es.explore.cards.endTitle}
        text={es.explore.cards.endText}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => navigate(catalogPath)}>{es.explore.cards.toCatalog}</Button>
            {filtered && (
              <Button variant="secondary" onClick={clear}>
                {es.explore.cards.clearFilters}
              </Button>
            )}
          </div>
        }
      />
    );
  }

  return (
    <div className="on-dark flex flex-col items-center gap-4 rounded-card bg-plum-900 px-4 py-6 text-chalk" style={{ backgroundImage: 'radial-gradient(circle at 50% 35%, var(--color-plum) 0%, transparent 60%)' }}>
      <AnimatePresence>{toast && (
        <div className="w-full max-w-md">
          <Toast
            tone="exito"
            message={toast.message}
            action={toast.viewRequests ? { label: es.explore.cards.viewRequests, onClick: () => navigate(requestsPath) } : undefined}
            onDismiss={() => setToast(null)}
          />
        </div>
      )}</AnimatePresence>
      {refusal && (
        <div className="w-full max-w-md">
          <Banner tone="error" onDismiss={() => setRefusal(null)} dismissLabel={es.adopt.dismissError}>
            {refusal}
          </Banner>
        </div>
      )}
      <AnimatePresence>{announcement && (
        <div className="w-full max-w-md">
          <Toast tone="info" message={announcement} onDismiss={() => setAnnouncement(null)} />
        </div>
      )}</AnimatePresence>

      <div className="relative w-full">
        <CoverFlow
          items={queue}
          getKey={(pet) => pet.id}
          label={es.explore.cards.label}
          getLabel={(pet, i, total) => es.explore.cards.slideLabel(i + 1, total, pet.name)}
          getSelectLabel={(pet) => es.explore.cards.select(pet.name)}
          activeIndex={current}
          onActiveChange={move}
          onKeyDown={handleKeyDown}
          renderItem={(pet) => {
            const cover = covers.get(pet.id);
            const zone = getZoneById(pet.zoneId);
            return (
              <PetCard
                variant="coverflow"
                pet={pet}
                photo={cover ? { src: photoUrl(cover), alt: cover.alt } : null}
                zoneLabel={zone ? toTitleCase(zone.name) : ''}
                onOpen={() => navigate(petPath(pet.id))}
              />
            );
          }}
        />
      </div>
      {help && queue.length > 1 && (
        <p className="rounded-full bg-chalk px-3 py-1 text-sm font-medium text-ink">{es.explore.cards.help}</p>
      )}

      <p aria-live="polite" className="font-medium sm:hidden">
        {es.explore.cards.position(current + 1, queue.length)}
      </p>
      <ol aria-hidden className="hidden gap-2 sm:flex">
        {queue.map((pet, i) => (
          <li key={pet.id} className={`size-2.5 rounded-full ${i === current ? 'bg-lime' : 'bg-chalk/40'}`} />
        ))}
      </ol>

      {active && (
        <>
          <PetActions
            petName={active.name}
            liked={false}
            onLike={handleLike}
            onPass={handlePass}
            onAdopt={() => setAsking(true)}
          />
          <Button variant="inverse" onClick={() => navigate(petPath(active.id))}>
            {es.explore.cards.viewProfile} →
          </Button>
        </>
      )}
      <AnimatePresence>{asking && active && (
        <RequestDialog
          petName={active.name}
          ownerName={users.find((u) => u.id === active.ownerId)?.name ?? ''}
          onConfirm={confirmRequest}
          onCancel={() => setAsking(false)}
        />
      )}</AnimatePresence>
    </div>
  );
}
