import { Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Button } from '../../components/Button';
import { ContactCard } from '../../components/ContactCard';
import { EmptyState } from '../../components/EmptyState';
import { PetCard } from '../../components/PetCard';
import { SlidingIndicator } from '../../components/SlidingIndicator';
import { useSlidingIndicator } from '../../motion/useSlidingIndicator';
import { pageTitleClass, segmentedGroupClass, segmentedItemClass, stagger } from '../../components/surfaces';
import { getZoneById } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import type { RequestStatus } from '../../domain/types';
import { toPublicPet } from '../../domain/views';
import { useSession } from '../../hooks/sessionContext';
import { useMyRequests, useRequesterNoticeIds } from '../../hooks/useNotices';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';
import { formatDateTime } from '../../lib/formatDate';
import { noticeService, type NoticeService } from '../../services';

interface MyRequestsPageProps {
  explorePath: string;
  petPath: (petId: string) => string;
  /** Replaceable in tests. */
  notices?: NoticeService;
}

type Filter = 'all' | Extract<RequestStatus, 'pending' | 'accepted'>;
const FILTERS: Filter[] = ['all', 'pending', 'accepted'];

/** «Mis solicitudes»: state of each request and, only when accepted, the owner's contact (RF-019, RN-006). */
export function MyRequestsPage({ explorePath, petPath, notices = noticeService }: MyRequestsPageProps) {
  const { userId } = useSession();
  const navigate = useAnimatedNavigate();
  const items = useMyRequests(userId ?? '');
  const unseen = useRequesterNoticeIds(userId ?? '');
  const [filter, setFilter] = useState<Filter>('all');
  const { attachContainer, attachIndicator } = useSlidingIndicator(filter);
  // Resolutions that were new when this list was opened keep their «nuevo» label during the visit (04 §9.10).
  const [fresh, setFresh] = useState<ReadonlySet<string>>(new Set());

  // Remembered during render (before they are marked as seen below), not in an effect.
  if (unseen.some((id) => !fresh.has(id))) setFresh(new Set([...fresh, ...unseen]));

  useEffect(() => {
    if (unseen.length > 0 && userId) notices.markRequesterSeen(userId);
  }, [unseen, userId, notices]);

  if (items.length === 0) {
    return (
      <section className="flex flex-col gap-4">
        <h1 className={pageTitleClass}>{es.myRequests.title}</h1>
        <EmptyState
          icon={Send}
          title={es.myRequests.emptyTitle}
          text={es.myRequests.emptyText}
          action={<Button onClick={() => navigate(explorePath)}>{es.myRequests.emptyAction}</Button>}
        />
      </section>
    );
  }

  const shown = filter === 'all' ? items : items.filter((item) => item.request.status === filter);

  return (
    <section className="flex flex-col gap-4">
      <h1 className={pageTitleClass}>{es.myRequests.title}</h1>

      <div role="group" aria-label={es.myRequests.filters} ref={attachContainer} className={`self-start ${segmentedGroupClass}`}>
        <SlidingIndicator attachIndicator={attachIndicator} tone="plum" />
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
            className={segmentedItemClass(filter === key)}
          >
            {es.myRequests[key]}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p role="status" className="py-6 text-ink-soft">
          {es.myRequests.emptyFilter}
        </p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {shown.map(({ request, view, cover, ownerName }, index) => {
            const pet = view.pet;
            const zone = getZoneById(pet.zoneId);
            return (
              <li key={request.id} style={stagger(index)} className="animate-rise-in flex flex-col gap-2">
                <PetCard
                  variant="fila"
                  pet={toPublicPet(pet)}
                  photo={cover ? { src: photoUrl(cover), alt: cover.alt } : null}
                  zoneLabel={zone ? toTitleCase(zone.name) : ''}
                  status={request.status}
                  onOpen={() => navigate(petPath(pet.id))}
                />
                <div className="flex flex-col gap-1 px-1">
                  {fresh.has(request.id) && (
                    <p className="font-bold text-plum">
                      <span className="rounded-full border border-ink bg-lime px-2 py-0.5 text-xs uppercase text-ink">{es.myRequests.isNew}</span>
                      <span className="sr-only"> {es.myRequests.newLabel}</span>
                    </p>
                  )}
                  <p className="text-ink-soft">{es.myRequests.requestedAt(formatDateTime(request.createdAt))}</p>
                  <p>{es.myRequests.owner(ownerName)}</p>
                  {request.status === 'pending' && <p className="font-medium">{es.myRequests.waiting}</p>}
                  {request.closeReason && <p className="font-medium">{es.closeReason[request.closeReason]}</p>}
                  {view.access === 'granted' && <ContactCard state="visible" contact={view.pet.contact} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
