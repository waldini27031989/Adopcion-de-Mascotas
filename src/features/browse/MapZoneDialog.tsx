import { ChevronLeft, ChevronRight, ImageOff, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { PetActions } from '../../components/PetActions';
import type { Photo } from '../../domain/types';
import type { PublicPet } from '../../domain/views';
import { es } from '../../i18n/es';
import { photoUrl } from '../../lib/assetUrl';

interface MapZoneDialogProps {
  zoneName: string;
  /** Pets currently available in this zone (PublicPet only: never exposes contact, RN-006). */
  pets: readonly PublicPet[];
  covers: ReadonlyMap<string, Photo>;
  likedIds: ReadonlySet<string>;
  onToggleLike: (petId: string, currentlyLiked: boolean) => void;
  onOpenPet: (petId: string) => void;
  onClose: () => void;
}

/**
 * Interactive modal for a selected map zone (RF-011, VD-26).
 * Renders as a bottom sheet on phones and a centered modal on desktop via `Dialog`.
 */
export function MapZoneDialog({
  zoneName,
  pets,
  covers,
  likedIds,
  onToggleLike,
  onOpenPet,
  onClose,
}: MapZoneDialogProps) {
  const [selectedPetId, setSelectedPetId] = useState<string | null>(() => pets[0]?.id ?? null);

  if (pets.length === 0) return null;

  const foundIndex = selectedPetId ? pets.findIndex((p) => p.id === selectedPetId) : 0;
  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const pet = pets[activeIndex]!;
  const cover = covers.get(pet.id) ?? null;
  const isLiked = likedIds.has(pet.id);
  const summary = es.ui.petSummary(es.species[pet.species], es.lifeStage[pet.lifeStage], es.sex[pet.sex]);

  function step(delta: number) {
    const next = (activeIndex + delta + pets.length) % pets.length;
    setSelectedPetId(pets[next]!.id);
  }

  return (
    <Dialog
      title={es.explore.map.selected(zoneName)}
      closeLabel={es.explore.map.closeDialog}
      icon={MapPin}
      variant="auto"
      dismissOnOutside
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        {pets.length > 1 && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ul aria-label={es.explore.map.zonePetsLabel} className="flex flex-wrap gap-1.5">
              {pets.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedPetId(item.id)}
                      className={`min-h-11 rounded-full border px-3.5 text-sm transition-colors duration-(--duration-fast) pressable ${
                        active
                          ? 'border-plum bg-plum font-bold text-chalk'
                          : 'border-plum-300 bg-surface font-medium text-ink hover:bg-plum-50'
                      }`}
                    >
                      {item.name}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-1">
              <span className="px-1 text-sm font-medium text-ink-soft" aria-live="polite">
                {es.explore.map.position(activeIndex + 1, pets.length)}
              </span>
              <button
                type="button"
                aria-label={es.explore.map.previous}
                onClick={() => step(-1)}
                className="inline-flex size-11 items-center justify-center rounded-full border border-plum-300 bg-surface text-plum transition-colors duration-(--duration-fast) pressable hover:bg-plum-50"
              >
                <ChevronLeft aria-hidden size={20} />
              </button>
              <button
                type="button"
                aria-label={es.explore.map.next}
                onClick={() => step(1)}
                className="inline-flex size-11 items-center justify-center rounded-full border border-plum-300 bg-surface text-plum transition-colors duration-(--duration-fast) pressable hover:bg-plum-50"
              >
                <ChevronRight aria-hidden size={20} />
              </button>
            </div>
          </div>
        )}

        <article className="flex flex-col gap-3">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-card bg-chalk-200">
            {cover ? (
              <img src={photoUrl(cover)} alt={cover.alt} className="size-full object-cover" />
            ) : (
              <span className="flex size-full items-center justify-center text-ink-soft" aria-hidden>
                <ImageOff size={32} />
              </span>
            )}
            <div className="absolute right-2.5 top-2.5">
              <PetActions
                petName={pet.name}
                liked={isLiked}
                onLike={() => onToggleLike(pet.id, isLiked)}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <h3 className="font-display text-2xl font-bold leading-tight text-plum">{pet.name}</h3>
            <p className="text-sm font-medium text-ink-soft">
              {summary}
              {pet.size ? ` · ${es.size[pet.size]}` : ''}
            </p>
            <p className="inline-flex items-center gap-1 text-sm font-medium text-plum">
              <MapPin aria-hidden size={16} />
              {zoneName}
            </p>
            {pet.description && (
              <p className="line-clamp-3 max-w-[70ch] text-sm leading-relaxed text-ink">
                {pet.description}
              </p>
            )}
          </div>

          <Button variant="primary" className="mt-1 w-full" onClick={() => onOpenPet(pet.id)}>
            {es.explore.map.viewProfile}
          </Button>
        </article>
      </div>
    </Dialog>
  );
}
