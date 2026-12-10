import { SlidersHorizontal, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { RadioChips } from '../../components/RadioChips';
import { ZoneCombobox } from '../../components/ZoneCombobox';
import { getZoneById, searchZones } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import { LIFE_STAGES, SPECIES, type LifeStage, type Species } from '../../domain/types';
import { es } from '../../i18n/es';
import type { SearchAggregations } from '../../search';
import type { StoredFilters } from '../../session';

interface FilterBarProps {
  value: StoredFilters;
  onChange: (filters: StoredFilters) => void;
  aggregations: SearchAggregations;
  resultCount: number;
}

const ALL = '';

function activeChips(value: StoredFilters): Array<{ key: keyof StoredFilters; label: string }> {
  const chips: Array<{ key: keyof StoredFilters; label: string }> = [];
  if (value.species) chips.push({ key: 'species', label: es.species[value.species] });
  if (value.lifeStage) chips.push({ key: 'lifeStage', label: es.lifeStage[value.lifeStage] });
  if (value.zoneId) {
    const zone = getZoneById(value.zoneId);
    chips.push({ key: 'zoneId', label: zone ? toTitleCase(zone.name) : value.zoneId });
  }
  return chips;
}

/**
 * Species, life stage and zone filters (RF-012, 04 §9.2). A side column on wide screens; on phones
 * it folds behind a «Filtros» button. The result count is announced politely.
 */
export function FilterBar({ value, onChange, aggregations, resultCount }: FilterBarProps) {
  const [open, setOpen] = useState(false);
  const chips = activeChips(value);
  const options = <T extends string>(values: readonly T[], labels: Record<T, string>, counts: Record<string, number>) => [
    { value: ALL, label: es.explore.filters.all },
    ...values.map((item) => ({ value: item, label: es.explore.filters.option(labels[item], counts[item] ?? 0), muted: (counts[item] ?? 0) === 0 })),
  ];

  return (
    <aside aria-label={es.explore.filters.title} className="flex flex-col gap-3 lg:sticky lg:top-4 lg:self-start">
      <div className="flex items-center justify-between gap-2">
        <Button
          variant="secondary"
          className="lg:hidden"
          iconLeft={<SlidersHorizontal aria-hidden size={20} />}
          aria-expanded={open}
          aria-controls="filter-panel"
          onClick={() => setOpen((current) => !current)}
        >
          {es.explore.filters.open(chips.length)}
        </Button>
        <h2 className="hidden font-display text-xl font-semibold tracking-tight text-plum lg:block">{es.explore.filters.title}</h2>
        {chips.length > 0 && (
          <Button variant="ghost" onClick={() => onChange({ species: null, lifeStage: null, zoneId: null })}>
            {es.explore.filters.clear}
          </Button>
        )}
      </div>

      {chips.length > 0 && (
        <ul aria-label={es.explore.filters.active} className="flex flex-wrap gap-2">
          {chips.map(({ key, label }) => (
            <li key={key} className="inline-flex items-center gap-1 rounded-full bg-plum-100 py-1 pl-3 pr-1 text-plum">
              <span className="font-medium">{label}</span>
              <button
                type="button"
                aria-label={es.explore.filters.remove(label)}
                onClick={() => onChange({ ...value, [key]: null })}
                className="flex size-9 items-center justify-center rounded-full hover:bg-surface/70 transition-colors duration-(--duration-fast)"
              >
                <X aria-hidden size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div id="filter-panel" className={`${open ? 'flex' : 'hidden'} flex-col gap-4 lg:flex`}>
        <RadioChips
          label={es.explore.filters.species}
          value={value.species ?? ALL}
          options={options<Species>(SPECIES, es.species, aggregations.species)}
          onChange={(next) => onChange({ ...value, species: (next || null) as Species | null })}
        />
        <RadioChips
          label={es.explore.filters.lifeStage}
          value={value.lifeStage ?? ALL}
          options={options<LifeStage>(LIFE_STAGES, es.lifeStage, aggregations.lifeStages)}
          onChange={(next) => onChange({ ...value, lifeStage: (next || null) as LifeStage | null })}
        />
        <ZoneCombobox
          label={es.explore.filters.zone}
          value={value.zoneId ?? ''}
          onChange={(zoneId) => onChange({ ...value, zoneId: zoneId || null })}
          search={searchZones}
          getZone={getZoneById}
        />
      </div>

      <p role="status" aria-live="polite" className="font-medium text-ink-soft">
        {es.explore.count(resultCount)}
      </p>
    </aside>
  );
}
