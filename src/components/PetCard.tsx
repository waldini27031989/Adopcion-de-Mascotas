import { ImageOff, MapPin } from 'lucide-react';
import { useRef, type ReactNode } from 'react';
import type { Photo } from '../domain/types';
import type { PublicPet } from '../domain/views';
import { es } from '../i18n/es';
import { markSharedElements } from '../motion/viewTransition';
import { StatusBadge, type StatusKind } from './StatusBadge';
import { cardClass, cardLiftClass } from './surfaces';

export type PetCardVariant = 'catalogo' | 'coverflow' | 'resumen' | 'fila';

interface PetCardProps {
  pet: PublicPet;
  /** Main photo; the card shows a placeholder when there is none. */
  photo: Pick<Photo, 'src' | 'alt'> | null;
  /** Zone text already resolved by the caller (04 §10.2). */
  zoneLabel: string;
  variant?: PetCardVariant;
  /** Overrides the status shown: a request state in lists such as "My requests". */
  status?: StatusKind;
  onOpen: () => void;
  /** Controls that sit over the card, such as the like heart. Kept outside the open button. */
  actions?: ReactNode;
  /** Drops border, shadow and radius when a parent container already frames the card. */
  flush?: boolean;
}

const FRAME: Record<PetCardVariant, string> = {
  catalogo: 'flex-col',
  coverflow: 'flex-col',
  resumen: 'flex-row items-center gap-3 p-3',
  fila: 'flex-row items-center gap-3 p-3',
};

// Rows and map summaries put the photo beside the text; the big cards stack them.
const BODY: Record<PetCardVariant, string> = {
  catalogo: 'flex-col',
  coverflow: 'flex-col',
  resumen: 'flex-row items-center gap-3',
  fila: 'flex-row items-center gap-3',
};

const PHOTO: Record<PetCardVariant, string> = {
  catalogo: 'aspect-[4/5] w-full',
  coverflow: 'aspect-[3/4] w-full rounded-sheet',
  resumen: 'size-20 shrink-0 rounded-control',
  fila: 'size-20 shrink-0 rounded-control',
};

/**
 * The one pet card of every view (RNF-024): only the size changes, not the behavior.
 * It receives `PublicPet`, so the owner's contact can never be rendered here (02 §3).
 */
export function PetCard({ pet, photo, zoneLabel, variant = 'catalogo', status, onOpen, actions, flush = false }: PetCardProps) {
  const overlay = variant === 'coverflow';
  const photoRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  // Availability is shown when it is bad news (04 §10.2) or in list rows; a request state overrides it.
  const availability: StatusKind = pet.available ? 'available' : 'unavailable';
  const shownStatus = status ?? (!pet.available || variant === 'fila' ? availability : null);
  const summary = es.ui.petSummary(es.species[pet.species], es.lifeStage[pet.lifeStage], es.sex[pet.sex]);

  return (
    <article
      data-pet-id={pet.id}
      className={`group/card relative flex overflow-hidden bg-surface ${flush ? '' : `${cardClass} ${cardLiftClass}`} ${FRAME[variant]}`}
    >
      <button
        type="button"
        onClick={() => {
          // The profile continues from this card's photo and name (VD-21).
          markSharedElements(photoRef.current, titleRef.current);
          onOpen();
        }}
        className={`flex min-w-0 flex-1 text-left ${BODY[variant]}`}>
        <span ref={photoRef} data-card-photo className={`relative block overflow-hidden bg-chalk-200 ${PHOTO[variant]}`}>
          {photo ? (
            <img src={photo.src} alt={photo.alt} loading="lazy" className="size-full object-cover transition-transform duration-(--duration-slow) ease-out group-hover/card:scale-[1.03]" />
          ) : (
            <span className="flex size-full flex-col items-center justify-center gap-1 text-ink-soft">
              <ImageOff aria-hidden size={24} />
              <span className="text-sm">{es.ui.petPhotoMissing}</span>
            </span>
          )}
          {overlay && (
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-plum-900/90 to-transparent p-4 pt-12 text-chalk">
              <span ref={titleRef} data-card-title className="block font-display text-2xl font-semibold">{pet.name}</span>
              <span className="block text-sm">{summary}</span>
            </span>
          )}
        </span>
        <span className={`flex min-w-0 flex-col gap-1 ${variant === 'catalogo' || overlay ? 'p-4' : ''}`}>
          {!overlay && <span ref={titleRef} data-card-title className="block truncate font-display text-xl font-semibold tracking-tight text-plum">{pet.name}</span>}
          {!overlay && <span className="text-hint font-medium text-ink-soft">{summary}</span>}
          <span className="flex items-center gap-1 text-sm text-ink-soft">
            <MapPin aria-hidden size={16} className="shrink-0" />
            <span className="truncate">{zoneLabel}</span>
          </span>
          {shownStatus && (
            <span className="mt-1">
              <StatusBadge status={shownStatus} size="sm" />
            </span>
          )}
        </span>
      </button>
      {actions && <div className="absolute right-2 top-2">{actions}</div>}
    </article>
  );
}
