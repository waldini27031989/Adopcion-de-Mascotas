import { MapPinOff } from 'lucide-react';
import type { ReactNode } from 'react';
import { es } from '../i18n/es';

/** Shown instead of the map when the base map cannot load; the other views keep working (RNF-011, CA-020). */
export function MapUnavailable({ action }: { action?: ReactNode }) {
  return (
    <div role="alert" className="flex min-h-72 flex-col items-center justify-center gap-3 rounded-card bg-chalk-200 p-6 text-center">
      <MapPinOff aria-hidden size={40} className="text-plum" />
      <h2 className="font-display text-2xl font-semibold text-plum">{es.explore.map.unavailableTitle}</h2>
      <p className="text-ink-soft">{es.explore.map.unavailableText}</p>
      {action}
    </div>
  );
}
