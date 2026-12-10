import { Clock, PawPrint, Pencil, Plus, TriangleAlert } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { NoticeBadge } from '../../components/NoticeBadge';
import { Dialog } from '../../components/Dialog';
import { EmptyState } from '../../components/EmptyState';
import { PetCard } from '../../components/PetCard';
import { Switch } from '../../components/Switch';
import { TextLink } from '../../components/TextLink';
import { Toast } from '../../components/Toast';
import { cardClass, pageTitleClass, stagger } from '../../components/surfaces';
import { getZoneById } from '../../data/zones';
import { DomainError } from '../../domain/errors';
import { toTitleCase } from '../../domain/text';
import { toPublicPet } from '../../domain/views';
import { useMyPets, type OwnedPet } from '../../hooks/usePets';
import { useOwnerNotices } from '../../hooks/useNotices';
import { useSession } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';
import { petService, type PetService } from '../../services';

interface MyPetsPageProps {
  publishPath: string;
  editPath: (petId: string) => string;
  requestsPath: (petId: string) => string;
  /** Replaceable in tests. */
  service?: PetService;
}

/** «Mis mascotas»: every pet of the user with its state, and the availability switch (RF-006, RF-007). */
export function MyPetsPage({ publishPath, editPath, requestsPath, service = petService }: MyPetsPageProps) {
  const { user } = useSession();
  const navigate = useAnimatedNavigate();
  const location = useLocation();
  const [notice, setNotice] = useState<string | null>(
    (location.state as { notice?: string } | null)?.notice ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<OwnedPet | null>(null);
  const items = useMyPets(user?.id ?? '');
  const { byPet: unseen } = useOwnerNotices(user?.id ?? '');
  if (!user) return null;

  function apply(item: OwnedPet, available: boolean) {
    setConfirming(null);
    try {
      service.setAvailability(user!.id, item.pet.id, available, item.pet.version);
      setError(null);
      setNotice(available ? es.myPets.nowAvailable(item.pet.name) : es.myPets.nowUnavailable(item.pet.name));
    } catch (failure) {
      if (!(failure instanceof DomainError)) throw failure;
      setError(failure.code === 'version_conflict' ? es.myPets.conflict : es.errors[failure.code]);
    }
  }

  function toggle(item: OwnedPet, available: boolean) {
    // Closing pending requests needs an explicit yes (RN-010, RNF-016).
    if (!available && item.pendingCount > 0) setConfirming(item);
    else apply(item, available);
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className={pageTitleClass}>{es.myPets.title}</h1>
        <Button variant="secondary" iconLeft={<Plus aria-hidden size={20} />} onClick={() => navigate(publishPath)}>
          {es.myPets.publish}
        </Button>
      </div>

      <AnimatePresence>{notice && <Toast tone="exito" message={notice} onDismiss={() => setNotice(null)} />}</AnimatePresence>
      {error && (
        <Banner tone="error" onDismiss={() => setError(null)} dismissLabel={es.myPets.dismissError}>
          {error}
        </Banner>
      )}

      {items.length === 0 ? (
        <EmptyState
          icon={PawPrint}
          title={es.myPets.emptyTitle}
          text={es.myPets.emptyText}
          action={<Button onClick={() => navigate(publishPath)}>{es.myPets.emptyAction}</Button>}
        />
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {items.map((item, index) => {
            const { pet, cover, pendingCount } = item;
            const zone = getZoneById(pet.zoneId);
            const state = pet.available ? es.petStatus.available : es.petStatus.unavailable;
            return (
              <li key={pet.id} style={stagger(index)} className={`animate-rise-in flex flex-col overflow-hidden ${cardClass}`}>
                <PetCard
                  variant="fila"
                  flush
                  pet={toPublicPet(pet)}
                  photo={cover ? { src: photoUrl(cover), alt: cover.alt } : null}
                  zoneLabel={zone ? toTitleCase(zone.name) : ''}
                  onOpen={() => navigate(editPath(pet.id))}
                />
                <div className={`flex flex-col gap-3 border-t border-chalk-200 px-3 py-3 ${pendingCount > 0 ? 'bg-plum-100' : 'bg-plum-50'}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className={`flex items-center gap-2 ${pendingCount > 0 ? 'font-bold text-plum' : 'text-ink-soft'}`}>
                      {pendingCount > 0 && <Clock aria-hidden size={18} />}
                      {es.myPets.pending(pendingCount)}
                      <NoticeBadge count={unseen.get(pet.id) ?? 0} />
                    </p>
                    <Switch
                      label={state}
                      aria-label={es.myPets.switchName(state, pet.name)}
                      checked={pet.available}
                      onChange={(checked) => toggle(item, checked)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <TextLink to={requestsPath(pet.id)} variant="action" aria-label={es.myPets.viewRequestsFor(pet.name)}>
                      {es.myPets.viewRequests}
                    </TextLink>
                    <TextLink to={editPath(pet.id)} variant="action">
                      <Pencil aria-hidden size={18} />
                      {es.myPets.edit}
                    </TextLink>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <AnimatePresence>{confirming && (
        <Dialog title={es.myPets.confirmTitle(confirming.pet.name)} closeLabel={es.myPets.closeDialog} onClose={() => setConfirming(null)} icon={TriangleAlert} tone="danger">
          <p className="mb-6">{es.myPets.confirmBody(confirming.pendingCount)}</p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="ghost" onClick={() => setConfirming(null)}>
              {es.myPets.cancel}
            </Button>
            <Button variant="danger" onClick={() => apply(confirming, false)}>
              {es.myPets.confirm}
            </Button>
          </div>
        </Dialog>
      )}</AnimatePresence>
    </section>
  );
}
