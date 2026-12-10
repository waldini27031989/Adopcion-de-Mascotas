import { CircleX, PartyPopper, PawPrint } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useAnimatedNavigate } from '../../motion/useAnimatedNavigate';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { EmptyState } from '../../components/EmptyState';
import { StatusBadge } from '../../components/StatusBadge';
import { TextLink } from '../../components/TextLink';
import { Toast } from '../../components/Toast';
import { SlidingIndicator } from '../../components/SlidingIndicator';
import { useSlidingIndicator } from '../../motion/useSlidingIndicator';
import { cardClass, pageTitleClass, segmentedGroupClass, segmentedItemClass, stagger } from '../../components/surfaces';
import { useSession } from '../../hooks/sessionContext';
import { useReceivedRequests, type ReceivedRequest } from '../../hooks/useNotices';
import { es } from '../../i18n/es';
import { formatDateTime } from '../../lib/formatDate';
import { adoptionService, noticeService, type AdoptionService, type NoticeService } from '../../services';

interface ReceivedRequestsPageProps {
  myPetsPath: string;
  /** Replaceable in tests. */
  adoption?: AdoptionService;
  notices?: NoticeService;
}

type Tab = 'pending' | 'resolved';
type Pending = { kind: 'accept' | 'reject'; item: ReceivedRequest };

/** Requests received on one pet, with accept and reject (RF-015 to RF-018). Only the owner gets here (RN-012). */
export function ReceivedRequestsPage({ myPetsPath, adoption = adoptionService, notices = noticeService }: ReceivedRequestsPageProps) {
  const { id } = useParams();
  const navigate = useAnimatedNavigate();
  const { userId } = useSession();
  const data = useReceivedRequests(id, userId ?? '');
  const [tab, setTab] = useState<Tab>('pending');
  const { attachContainer, attachIndicator } = useSlidingIndicator(tab);
  const [confirming, setConfirming] = useState<Pending | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  // Opening the page counts the requests as seen; new ones that arrive while it is open too (RF-015).
  const unseen = data ? data.items.filter((item) => !item.request.seenByOwner).length : 0;
  useEffect(() => {
    if (unseen > 0 && id && userId) notices.markOwnerSeen(userId, id);
  }, [unseen, id, userId, notices]);

  if (!data) {
    return (
      <EmptyState
        icon={PawPrint}
        title={es.received.notFoundTitle}
        text={es.received.notFoundText}
        action={<Button onClick={() => navigate(myPetsPath)}>{es.received.back}</Button>}
      />
    );
  }

  const { pet, items } = data;
  const pending = items.filter((item) => item.request.status === 'pending');
  const resolved = items.filter((item) => item.request.status !== 'pending');
  const shown = tab === 'pending' ? pending : resolved;

  function resolve({ kind, item }: Pending) {
    setConfirming(null);
    const result = kind === 'accept' ? adoption.accept(userId ?? '', item.request.id) : adoption.reject(userId ?? '', item.request.id);
    const requester = item.requester?.name ?? es.received.unknownRequester;
    if (result.ok) {
      setProblem(null);
      setDone(kind === 'accept' ? es.received.accepted(requester, pet.name) : es.received.rejected(requester));
    } else {
      // The list is live, so it already shows the current state; only the reason is added (RN-022).
      setDone(null);
      setProblem(es.received.refusal[result.reason]);
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <TextLink to={myPetsPath} variant="back">← {es.received.back}</TextLink>
      <h1 className={pageTitleClass}>{es.received.title(pet.name)}</h1>

      <AnimatePresence>{done && <Toast tone="exito" message={done} onDismiss={() => setDone(null)} />}</AnimatePresence>
      {problem && (
        <Banner tone="warning" onDismiss={() => setProblem(null)} dismissLabel={es.received.dismiss}>
          {problem}
        </Banner>
      )}

      <div role="tablist" aria-label={es.received.tabs} ref={attachContainer} className={`self-start ${segmentedGroupClass}`}>
        <SlidingIndicator attachIndicator={attachIndicator} tone="plum" />
        {(['pending', 'resolved'] as const).map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={segmentedItemClass(tab === key)}
          >
            {key === 'pending' ? es.received.pendingTab(pending.length) : es.received.resolvedTab(resolved.length)}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="py-6 text-ink-soft" role="status">
          {items.length === 0 ? es.received.emptyAll : tab === 'pending' ? es.received.emptyPending : es.received.emptyResolved}
        </p>
      ) : (
        <ul role="tabpanel" className="grid gap-4 md:grid-cols-2">
          {shown.map((item, index) => (
            <RequestItem
              key={item.request.id}
              item={item}
              index={index}
              onAccept={() => setConfirming({ kind: 'accept', item })}
              onReject={() => setConfirming({ kind: 'reject', item })}
            />
          ))}
        </ul>
      )}

      <AnimatePresence>
      {confirming && (
        <ConfirmResolve
          pending={confirming}
          petName={pet.name}
          others={pending.length - 1}
          onCancel={() => setConfirming(null)}
          onConfirm={() => resolve(confirming)}
        />
      )}
      </AnimatePresence>
    </section>
  );
}

function RequestItem({ item, index, onAccept, onReject }: { item: ReceivedRequest; index: number; onAccept: () => void; onReject: () => void }) {
  const { request, requester } = item;
  const name = requester?.name ?? es.received.unknownRequester;
  return (
    <li style={stagger(index)} className={`animate-rise-in flex flex-col gap-2 p-4 ${cardClass}`}>
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-display text-xl font-semibold text-plum">{name}</h2>
        <StatusBadge status={request.status} size="sm" />
      </div>
      <p className="text-ink-soft">{es.received.requestedAt(formatDateTime(request.createdAt))}</p>
      <p>{[requester?.phone, requester?.email].filter(Boolean).join(' · ') || es.received.contactMissing}</p>
      <p>
        <span className="text-ink-soft">{es.received.message}: </span>
        {request.message ?? es.received.noMessage}
      </p>
      {request.closeReason && <p className="font-medium">{es.closeReason[request.closeReason]}</p>}
      {request.status === 'pending' && (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button variant="primary" className="min-w-40" onClick={onAccept}>
            {es.received.accept}
          </Button>
          <Button variant="secondary" className="min-w-40" onClick={onReject}>
            {es.received.reject}
          </Button>
        </div>
      )}
    </li>
  );
}

function ConfirmResolve({
  pending,
  petName,
  others,
  onCancel,
  onConfirm,
}: {
  pending: Pending;
  petName: string;
  others: number;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const requester = pending.item.requester?.name ?? es.received.unknownRequester;
  const accept = pending.kind === 'accept';
  return (
    <Dialog
      title={accept ? es.received.acceptTitle(requester, petName) : es.received.rejectTitle(requester)}
      closeLabel={es.received.close}
      onClose={onCancel}
      icon={accept ? PartyPopper : CircleX}
      tone={accept ? 'default' : 'danger'}
    >
      <p className="mb-6">{accept ? es.received.acceptBody(petName, requester, others) : es.received.rejectBody(requester, petName)}</p>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="ghost" onClick={onCancel}>
          {es.received.cancel}
        </Button>
        <Button variant={accept ? 'primary' : 'danger'} onClick={onConfirm}>
          {accept ? es.received.accept : es.received.reject}
        </Button>
      </div>
    </Dialog>
  );
}
