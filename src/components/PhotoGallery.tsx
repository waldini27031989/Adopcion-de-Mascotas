import { ImageOff } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { es } from '../i18n/es';
import { SHARED_PHOTO } from '../motion/viewTransition';
import { Dialog } from './Dialog';

export interface GalleryPhoto {
  src: string;
  alt: string;
}

/**
 * Flat gallery of the profile (VD-17): big photo with counter, thumbnails when there are several,
 * and a full-screen view on tap.
 */
export function PhotoGallery({ photos }: { photos: readonly GalleryPhoto[] }) {
  const [active, setActive] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const current = photos[Math.min(active, photos.length - 1)];

  if (!current) {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-1 rounded-card bg-chalk-200 text-ink-soft">
        <ImageOff aria-hidden size={32} />
        <span>{es.gallery.none}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <button
          type="button"
          aria-label={es.gallery.enlarge}
          onClick={() => setEnlarged(true)}
          className="block w-full overflow-hidden rounded-card bg-chalk-200 shadow-card"
          style={{ viewTransitionName: SHARED_PHOTO }}
        >
          <img src={current.src} alt={current.alt} className="aspect-[4/3] w-full object-cover" />
        </button>
        {photos.length > 1 && (
          <span className="absolute bottom-3 right-3 rounded-full bg-plum-900/80 px-3 py-1 text-sm font-bold text-white">
            {es.gallery.counter(active + 1, photos.length)}
          </span>
        )}
      </div>
      {photos.length > 1 && (
        <ul aria-label={es.gallery.label} className="flex gap-2 overflow-x-auto p-1">
          {photos.map((photo, index) => (
            <li key={`${photo.src}-${index}`}>
              <button
                type="button"
                aria-label={es.gallery.show(index + 1)}
                aria-current={index === active}
                onClick={() => setActive(index)}
                className={`block size-16 overflow-hidden rounded-control border-2 transition-opacity ${
                  index === active ? 'border-plum ring-2 ring-plum ring-offset-2' : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <img src={photo.src} alt="" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <AnimatePresence>{enlarged && (
        <Dialog title={current.alt} closeLabel={es.gallery.close} onClose={() => setEnlarged(false)} dismissOnOutside>
          <img src={current.src} alt={current.alt} className="max-h-[75vh] w-full object-contain" />
        </Dialog>
      )}</AnimatePresence>
    </div>
  );
}
