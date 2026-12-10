import { ChevronRight, Images, ImageOff, MapPin } from 'lucide-react';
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
  /** Photos of the pet; the full-bleed card shows a badge when there is more than one. */
  photoCount?: number;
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
  catalogo: 'relative aspect-[4/5] w-full',
  // The photo fills the whole card; text and actions sit over it (04 §9.4).
  coverflow: 'absolute inset-0',
  resumen: 'relative size-20 shrink-0 rounded-control',
  fila: 'relative size-20 shrink-0 rounded-control',
};

/**
 * The one pet card of every view (RNF-024): only the size changes, not the behavior.
 * It receives `PublicPet`, so the owner's contact can never be rendered here (02 §3).
 */
export function PetCard({ pet, photo, zoneLabel, variant = 'catalogo', status, onOpen, actions, flush = false, photoCount = 0 }: PetCardProps) {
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
      className={`group/card relative flex overflow-hidden ${
        overlay ? 'h-full bg-plum-900 md:rounded-sheet md:shadow-overlay md:ring-1 md:ring-white/10' : `bg-surface ${flush ? '' : `${cardClass} ${cardLiftClass}`}`
      } ${FRAME[variant]}`}
    >
      <button
        type="button"
        onClick={() => {
          // The profile continues from this card's photo and name (VD-21).
          markSharedElements(photoRef.current, titleRef.current);
          onOpen();
        }}
        className={`relative flex min-w-0 flex-1 text-left ${BODY[variant]}`}>
        <span ref={photoRef} data-card-photo className={`block overflow-hidden bg-chalk-200 ${PHOTO[variant]}`}>
          {photo ? (
            <img src={photo.src} alt={photo.alt} loading="lazy" className={`size-full object-cover ${overlay ? 'object-[50%_30%]' : ''} transition-transform duration-(--duration-slow) ease-out group-hover/card:scale-[1.03]`} />
          ) : (
            <span className="flex size-full flex-col items-center justify-center gap-1 text-ink-soft">
              <ImageOff aria-hidden size={24} />
              <span className="text-sm">{es.ui.petPhotoMissing}</span>
            </span>
          )}
          {overlay && (
            <>
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-plum-900 via-plum-900/70 to-transparent" />
              {photoCount > 1 && (
                <span className="absolute left-3 top-3 inline-flex max-md:top-[4.25rem] items-center gap-1.5 rounded-full bg-plum-900/70 px-3 py-1 text-sm font-medium text-chalk backdrop-blur-sm">
                  <Images aria-hidden size={16} />
                  {es.ui.photoCount(photoCount)}
                </span>
              )}
              {/* Room under the text for the action row, so the text sits at the same height on every card. */}
              <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1 px-4 pb-28 text-chalk md:px-5">
                <span className="flex items-end justify-between gap-3">
                  <span ref={titleRef} data-card-title className="block truncate font-display text-3xl font-extrabold leading-tight md:text-4xl">{pet.name}</span>
                  {/* Only the card in front (the one with actions) invites to open the profile. */}
                  {actions && (
                    <span className="mb-1 inline-flex shrink-0 items-center gap-0.5 text-sm font-semibold text-lime">
                      {es.explore.cards.viewProfile}
                      <ChevronRight size={16} />
                    </span>
                  )}
                </span>
                <span className="text-base font-medium">{summary}</span>
                <span className="flex items-center gap-1 text-sm">
                  <MapPin aria-hidden size={16} className="shrink-0" />
                  <span className="truncate">{zoneLabel}</span>
                </span>
              </span>
            </>
          )}
        </span>
        {!overlay && (
          <span className={`flex min-w-0 flex-col gap-1 ${variant === 'catalogo' ? 'p-4' : ''}`}>
            <span ref={titleRef} data-card-title className="block truncate font-display text-xl font-semibold tracking-tight text-plum">{pet.name}</span>
            <span className="text-hint font-medium text-ink-soft">{summary}</span>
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
        )}
      </button>
      {actions && <div className={overlay ? 'absolute inset-x-0 bottom-0 p-3 md:p-4' : 'absolute right-2 top-2'}>{actions}</div>}
    </article>
  );
}
