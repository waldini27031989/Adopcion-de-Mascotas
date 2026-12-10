import { ChevronLeft, ChevronRight, ImagePlus, LoaderCircle, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Banner } from '../../components/Banner';
import { Button } from '../../components/Button';
import { IconButton } from '../../components/IconButton';
import { ACCEPTED_PHOTO_TYPES } from '../../domain/validation/photo';
import { useStorageUsage } from '../../hooks/useStorageUsage';
import { es } from '../../i18n/es';
import { photoService, type PhotoService } from '../../services';

/** A photo chosen in the form, not stored yet. The first one is the cover (order 0). */
export interface DraftPhoto {
  key: string;
  src: string;
}

interface PhotoUploaderProps {
  photos: readonly DraftPhoto[];
  onChange(photos: DraftPhoto[]): void;
  /** Form-level message such as «Añade al menos una foto». */
  error?: string;
  /** Replaceable in tests. */
  service?: Pick<PhotoService, 'prepare'>;
}

/** Picks, shrinks, orders and removes the photos of a pet (RF-004; D-40, RNF-013). */
export function PhotoUploader({ photos, onChange, error, service = photoService }: PhotoUploaderProps) {
  const { nearLimit } = useStorageUsage();
  const [processing, setProcessing] = useState<string[]>([]);
  const [rejections, setRejections] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);
  // Files finish one after another while the parent re-renders; this keeps the list current in between.
  const latest = useRef<readonly DraftPhoto[]>(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);

  const emit = (next: DraftPhoto[]) => {
    latest.current = next;
    onChange(next);
  };

  async function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = ''; // lets the same file be chosen again
    const entries = files.map((file) => ({ file, key: crypto.randomUUID() }));
    setRejections([]);
    setProcessing((current) => [...current, ...entries.map((entry) => entry.key)]);
    const failed: string[] = [];
    for (const { file, key } of entries) {
      const result = await service.prepare(file);
      if (result.ok) emit([...latest.current, { key, src: result.src }]);
      else failed.push(es.photos.rejected[result.reason](file.name));
      setProcessing((current) => current.filter((pending) => pending !== key));
    }
    setRejections(failed);
  }

  const move = (from: number, to: number) => {
    const moved = photos[from];
    if (!moved) return;
    const next = photos.filter((_, index) => index !== from);
    next.splice(to, 0, moved);
    emit(next);
  };

  return (
    <fieldset aria-invalid={error ? true : undefined} className="grid gap-3">
      <legend className="sr-only">{es.photos.label}</legend>
      {nearLimit && <Banner tone="warning">{es.photos.lowSpace}</Banner>}
      {rejections.length > 0 && (
        <Banner tone="error" onDismiss={() => setRejections([])} dismissLabel={es.photos.dismissErrors}>
          {rejections.join(' ')}
        </Banner>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((photo, index) => (
          <li key={photo.key} className="grid gap-1 rounded-control bg-surface p-2 shadow-xs ring-1 ring-plum-900/10">
            <div className="relative">
              <img
                src={photo.src}
                alt={es.photos.thumbnailAlt(index + 1)}
                className="aspect-square w-full rounded-control object-cover"
              />
              {index === 0 && (
                <span className="absolute left-2 top-2 rounded-full bg-plum px-2 py-0.5 text-sm font-bold text-chalk">
                  {es.photos.cover}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between">
              <IconButton
                label={es.photos.moveEarlier(index + 1)}
                icon={ChevronLeft}
                disabled={index === 0}
                onClick={() => move(index, index - 1)}
              />
              <IconButton
                label={es.photos.remove(index + 1)}
                icon={Trash2}
                onClick={() => emit(photos.filter((p) => p.key !== photo.key))}
              />
              <IconButton
                label={es.photos.moveLater(index + 1)}
                icon={ChevronRight}
                disabled={index === photos.length - 1}
                onClick={() => move(index, index + 1)}
              />
            </div>
          </li>
        ))}
        {processing.map((key) => (
          <li
            key={key}
            role="status"
            aria-label={es.photos.processing}
            className="flex aspect-square flex-col items-center justify-center gap-2 rounded-control border-2 border-dashed border-plum-300 bg-chalk-200 text-ink-soft"
          >
            <LoaderCircle aria-hidden className="animate-spin" />
            <span className="text-sm">{es.photos.processing}</span>
          </li>
        ))}
      </ul>
      <input
        ref={input}
        type="file"
        multiple
        accept={ACCEPTED_PHOTO_TYPES.join(',')}
        onChange={handleFiles}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
      />
      <div>
        <Button variant="secondary" iconLeft={<ImagePlus aria-hidden size={20} />} onClick={() => input.current?.click()}>
          {es.photos.add}
        </Button>
      </div>
      <p className="text-sm text-ink-soft">{es.photos.hint}</p>
      {error && (
        <p role="alert" className="font-medium text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
