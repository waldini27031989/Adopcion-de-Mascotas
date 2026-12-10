import { Heart, Maximize2, Minimize2, PawPrint, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useContext, useEffect, useState, type KeyboardEvent } from 'react';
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
import { SessionContext, useSession } from '../../hooks/sessionContext';
import { usePassedPets } from '../../hooks/useBrowseFilters';
import { useFavoritePetIds } from '../../hooks/useFavorites';
import { useRequestedPetIds } from '../../hooks/useNotices';
import { useAllPets, useCoverPhotos, usePhotoCounts } from '../../hooks/usePets';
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
  const session = useContext(SessionContext);
  const { passed, pass } = usePassedPets();
  const liked = useFavoritePetIds(userId);
  const requested = useRequestedPetIds(userId);
  const covers = useCoverPhotos();
  const photoCounts = usePhotoCounts();
  const allPets = useAllPets();
  const users = usePersistenceValue((db) => db.users.get());

  const baseQueue = explorationQueue(result.hits, { passed, favorites: liked, requested });
  const [index, setIndex] = useState(() => {
    // Coming back from a pet profile opened from here: resume at that pet.
    const resumeId = session.takeResumePet();
    return Math.max(baseQueue.findIndex((pet) => pet.id === resumeId), 0);
  });
  // The pet just liked/passed stays in its slot while its stamp plays, so the stamp and the toast
  // are shown over that pet instead of over the next one.
  const [leaving, setLeaving] = useState<{ pet: (typeof baseQueue)[number]; at: number } | null>(null);
  const queue = leaving && !baseQueue.some((pet) => pet.id === leaving.pet.id)
    ? [...baseQueue.slice(0, leaving.at), leaving.pet, ...baseQueue.slice(leaving.at)]
    : baseQueue;
  const [asking, setAsking] = useState(false);
  const [toast, setToast] = useState<{ message: string; viewRequests?: boolean } | null>(null);
  const [refusal, setRefusal] = useState<string | null>(null);
  const [help, setHelp] = useState(!helpShown);
  // Tablet/desktop only: the stage covers the whole window (04 §9.4). Visual only, never persisted.
  const [immersive, setImmersive] = useState(false);
  useEffect(() => {
    if (!immersive) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      // A dialog opened over the stage takes Escape first.
      if (event.key === 'Escape' && !document.querySelector('[role="dialog"]')) setImmersive(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [immersive]);
  // Brief «Me gusta» / «Paso» stamp over the stage; `n` restarts the animation on a repeat (04 §5.2).
  const [stamp, setStamp] = useState<{ kind: 'like' | 'pass'; n: number } | null>(null);
  useEffect(() => {
    if (!stamp) return;
    const timer = setTimeout(() => {
      setStamp(null);
      setLeaving(null);
    }, 750);
    return () => clearTimeout(timer);
  }, [stamp]);
  // Last pet shown at the front: if it disappears because it became unavailable, it is announced (04 §9.4).
  const [front, setFront] = useState<{ id: string; name: string } | null>(null);
  const [announcement, setAnnouncement] = useState<string | null>(null);

  const current = Math.min(Number.isFinite(index) ? index : 0, Math.max(queue.length - 1, 0));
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

  function openProfile(petId: string) {
    session.setResumePet(petId);
    navigate(petPath(petId));
  }

  function handlePass() {
    if (!active || leaving) return;
    setLeaving({ pet: active, at: current });
    pass(active.id);
    setToast(null);
    setStamp((previous) => ({ kind: 'pass', n: (previous?.n ?? 0) + 1 }));
  }

  function handleLike() {
    if (!active || leaving) return;
    const outcome = favorites.like(userId, active.id);
    if (outcome.ok) {
      setLeaving({ pet: active, at: current });
      setToast({ message: es.explore.cards.saved });
      setStamp((previous) => ({ kind: 'like', n: (previous?.n ?? 0) + 1 }));
    } else setRefusal(es.favorites.refusal[outcome.reason]);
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
    else if (key === 'enter') openProfile(active.id);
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
    <div
      className={`${immersive ? 'md:fixed md:inset-0 md:z-40 md:max-h-none md:rounded-none md:bg-plum-900 ' : ''}on-dark relative flex min-h-[18rem] flex-1 flex-col gap-1 bg-transparent p-0 text-chalk max-md:-mx-4 max-md:-mb-[2.75rem] md:max-h-[52rem] md:min-h-[max(28rem,min(46rem,calc(100dvh-11rem)))] md:gap-3 md:rounded-card md:bg-plum-900 md:p-4 md:[background-image:radial-gradient(circle_at_50%_40%,var(--color-plum)_0%,transparent_65%)]`}
    >
      <button
        type="button"
        onClick={() => setImmersive((on) => !on)}
        aria-pressed={immersive}
        aria-label={immersive ? es.explore.cards.exitFullscreen : es.explore.cards.enterFullscreen}
        title={immersive ? es.explore.cards.exitFullscreen : es.explore.cards.enterFullscreen}
        className="absolute left-4 top-4 z-30 hidden size-12 items-center justify-center rounded-full border border-white/25 bg-plum-900/35 text-chalk backdrop-blur-md hover:bg-plum-900/55 md:inline-flex"
      >
        {immersive ? <Minimize2 size={20} aria-hidden /> : <Maximize2 size={20} aria-hidden />}
      </button>
      {/* Messages float over the photo so they never change the height of the card. */}
      <div className="pointer-events-none absolute inset-x-0 top-28 z-30 flex flex-col items-center gap-2 px-4 md:top-20">
        <AnimatePresence>{toast && (
          <div className="pointer-events-auto w-full max-w-md">
            <Toast
              tone="exito"
              message={toast.message}
              action={toast.viewRequests ? { label: es.explore.cards.viewRequests, onClick: () => navigate(requestsPath) } : undefined}
              onDismiss={() => setToast(null)}
            />
          </div>
        )}</AnimatePresence>
        {refusal && (
          <div className="pointer-events-auto w-full max-w-md">
            <Banner tone="error" onDismiss={() => setRefusal(null)} dismissLabel={es.adopt.dismissError}>
              {refusal}
            </Banner>
          </div>
        )}
        <AnimatePresence>{announcement && (
          <div className="pointer-events-auto w-full max-w-md">
            <Toast tone="info" message={announcement} onDismiss={() => setAnnouncement(null)} />
          </div>
        )}</AnimatePresence>
        {help && queue.length > 1 && (
          <p className="rounded-full bg-chalk px-3 py-1 text-sm font-medium text-ink shadow-card">{es.explore.cards.help}</p>
        )}
      </div>

      {stamp && (
        <div aria-hidden className="pointer-events-none absolute inset-0 z-30 grid place-items-center">
          <span
            key={stamp.n}
            className={`animate-stamp inline-flex items-center gap-2 rounded-full border-4 px-6 py-3 font-display text-3xl font-extrabold uppercase shadow-overlay ${
              stamp.kind === 'like' ? 'border-ink bg-lime text-ink' : 'border-chalk bg-plum-900/85 text-chalk'
            }`}
          >
            {stamp.kind === 'like' ? <Heart size={32} className="fill-ink" /> : <X size={32} />}
            {stamp.kind === 'like' ? es.explore.cards.stampLike : es.explore.cards.stampPass}
          </span>
        </div>
      )}

      <CoverFlow
        className="min-h-0 flex-1"
        items={queue}
        getKey={(pet) => pet.id}
        label={es.explore.cards.label}
        getLabel={(pet, i, total) => es.explore.cards.slideLabel(i + 1, total, pet.name)}
        getSelectLabel={(pet) => es.explore.cards.select(pet.name)}
        arrowLabels={{ previous: es.explore.cards.previous, next: es.explore.cards.next }}
        activeIndex={current}
        onActiveChange={move}
        onKeyDown={handleKeyDown}
        renderItem={(pet, isActive) => {
          const cover = covers.get(pet.id);
          const zone = getZoneById(pet.zoneId);
          return (
            <PetCard
              variant="coverflow"
              pet={pet}
              photo={cover ? { src: photoUrl(cover), alt: cover.alt } : null}
              zoneLabel={zone ? toTitleCase(zone.name) : ''}
              photoCount={photoCounts.get(pet.id)}
              onOpen={() => openProfile(pet.id)}
              actions={
                isActive ? (
                  <PetActions
                    layout="row"
                    petName={pet.name}
                    liked={false}
                    onLike={handleLike}
                    onPass={handlePass}
                    onAdopt={() => setAsking(true)}
                  />
                ) : undefined
              }
            />
          );
        }}
      />

      {/* Phones: a pill over the photo, so it takes no height. */}
      <p aria-live="polite" className="absolute right-3 top-[4.25rem] z-20 rounded-full bg-plum-900/70 px-3 py-1 text-sm font-medium backdrop-blur-sm md:hidden">
        {es.explore.cards.position(current + 1, queue.length)}
      </p>
      <ol aria-hidden className="hidden justify-center gap-2 md:flex">
        {queue.map((pet, i) => (
          <li key={pet.id} className={`size-2.5 rounded-full ${i === current ? 'bg-lime' : 'bg-chalk/40'}`} />
        ))}
      </ol>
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
