import { useMemo } from 'react';
import type { PublicPet } from '../../domain/views';
import { useBrowseFilters, type BrowseFilters } from '../../hooks/useBrowseFilters';
import { useSession } from '../../hooks/sessionContext';
import { useAllPets } from '../../hooks/usePets';
import type { SearchResult } from '../../search';
import { browse } from '../../services/browseService';

export interface BrowseState extends BrowseFilters {
  result: SearchResult<PublicPet>;
}

/**
 * The search result for the user of this tab with the tab's filters. Live: a pet that another tab
 * marks unavailable leaves the list without reloading (RF-008).
 */
export function useBrowse(): BrowseState {
  const { userId } = useSession();
  const pets = useAllPets();
  const filterState = useBrowseFilters();
  const { filters } = filterState;
  const result = useMemo(() => browse(pets, userId ?? '', filters), [pets, userId, filters]);
  return { ...filterState, result };
}
