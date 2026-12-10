import { PawPrint, SearchX } from 'lucide-react';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { es } from '../../i18n/es';

/** The two ways a view has nothing to show: no pet at all, or the filters leave none (RF-012). */
export function EmptyResults({ filtered, onClear }: { filtered: boolean; onClear: () => void }) {
  return filtered ? (
    <EmptyState
      icon={SearchX}
      title={es.explore.noResultsTitle}
      text={es.explore.noResultsText}
      action={<Button onClick={onClear}>{es.explore.filters.clearAll}</Button>}
    />
  ) : (
    <EmptyState icon={PawPrint} title={es.explore.emptyTitle} text={es.explore.emptyText} />
  );
}
