import { SlidersHorizontal, X } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { RadioChips } from '../../components/RadioChips';
import { ZoneCombobox } from '../../components/ZoneCombobox';
import { getZoneById, searchZones } from '../../data/zones';
import { toTitleCase } from '../../domain/text';
import { LIFE_STAGES, SPECIES, type LifeStage, type Species } from '../../domain/types';
import { es } from '../../i18n/es';
import { useMediaQuery } from '../../lib/useMediaQuery';
import type { SearchAggregations } from '../../search';
import type { StoredFilters } from '../../session';

interface FilterProps {
  value: StoredFilters;
  onChange: (filters: StoredFilters) => void;
}

interface FilterTriggerProps extends FilterProps {
  aggregations: SearchAggregations;
  resultCount: number;
  /** Icon-only button on a translucent background, for when it floats over the exploration stage. */
  floating?: boolean;
}

/** Translucent, icon-only «Filtros» over the exploration stage; the label stays for screen readers. */
const FLOATING_BUTTON =
  'size-12 gap-0! border! border-white/25! bg-plum-900/35! px-0! text-chalk! backdrop-blur-md hover:bg-plum-900/55!';

const ALL = '';
const NO_FILTERS: StoredFilters = { species: null, lifeStage: null, zoneId: null };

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
 * «Filtros» button for the Explore header (RF-012, 04 §9.2). It opens the filters in a popover under the button
 * (a bottom sheet on phones); the choices apply as they are made and the result count is on the apply button.
 */
export function FilterTrigger({ value, onChange, aggregations, resultCount, floating = false }: FilterTriggerProps) {
  const [open, setOpen] = useState(false);
  const wide = useMediaQuery('(min-width: 768px)');
  const anchorRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const activeCount = activeChips(value).length;
  const options = <T extends string>(values: readonly T[], labels: Record<T, string>, counts: Record<string, number>) => [
    { value: ALL, label: es.explore.filters.all },
    ...values.map((item) => ({ value: item, label: es.explore.filters.option(labels[item], counts[item] ?? 0), muted: (counts[item] ?? 0) === 0 })),
  ];

  const content = (
    <div className="flex flex-col gap-5">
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
      <div className="flex gap-3">
        {activeCount > 0 && (
          <Button variant="secondary" onClick={() => onChange(NO_FILTERS)}>
            {es.explore.filters.clear}
          </Button>
        )}
        <Button className="flex-1" onClick={() => setOpen(false)}>
          {es.explore.filters.apply(resultCount)}
        </Button>
      </div>
    </div>
  );

  // Outside press and Esc close the popover; focus goes back to the button.
  useEffect(() => {
    if (!open || !wide) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!anchorRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open, wide]);

  const triggerButton = (
    <Button
      ref={buttonRef}
      variant="secondary"
      iconLeft={<SlidersHorizontal aria-hidden size={20} />}
      aria-haspopup="dialog"
      aria-expanded={open}
      className={floating ? FLOATING_BUTTON : undefined}
      onClick={() => setOpen((current) => !current)}
    >
      <span className={floating ? 'sr-only' : undefined}>{es.explore.filters.open(activeCount)}</span>
    </Button>
  );

  // From 768 px: a popover anchored under the button. Below: the bottom sheet.
  if (wide) {
    return (
      <div
        ref={anchorRef}
        className="relative"
        onKeyDown={(event) => {
          if (event.key !== 'Escape' || event.defaultPrevented || !open) return;
          setOpen(false);
          buttonRef.current?.focus();
        }}
      >
        {triggerButton}
        {open && (
          <div
            role="dialog"
            aria-label={es.explore.filters.title}
            className="animate-dialog-in absolute right-0 top-full z-40 mt-2 w-[min(24rem,calc(100vw-3rem))] origin-top-right rounded-sheet border border-plum-300 bg-surface p-5 shadow-overlay"
          >
            {content}
          </div>
        )}
      </div>
    );
  }

  return (
    <>
      {triggerButton}
      <AnimatePresence>
        {open && (
          <Dialog dismissOnOutside title={es.explore.filters.title} closeLabel={es.explore.filters.closeSheet} onClose={() => setOpen(false)}>
            {content}
          </Dialog>
        )}
      </AnimatePresence>
    </>
  );
}

interface ActiveFiltersProps extends FilterProps {
  resultCount: number;
  /** Keep the count for screen readers only, to give the height to the page below: on phones, or at every size. */
  quietCount?: 'phone' | 'always';
}

/** Removable chips for the active filters and the result count, announced politely. */
export function ActiveFilters({ value, onChange, resultCount, quietCount }: ActiveFiltersProps) {
  const chips = activeChips(value);
  return (
    <div className="flex flex-col gap-2">
      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <ul aria-label={es.explore.filters.active} className="flex flex-wrap gap-2">
            {chips.map(({ key, label }) => (
              <li key={key} className="inline-flex items-center gap-1 rounded-full bg-plum-100 py-1 pl-3 pr-1 text-plum">
                <span className="font-medium">{label}</span>
                <button
                  type="button"
                  aria-label={es.explore.filters.remove(label)}
                  onClick={() => onChange({ ...value, [key]: null })}
                  className="flex size-9 items-center justify-center rounded-full pressable hover:bg-surface/70"
                >
                  <X aria-hidden size={16} />
                </button>
              </li>
            ))}
          </ul>
          <Button variant="ghost" onClick={() => onChange(NO_FILTERS)}>
            {es.explore.filters.clear}
          </Button>
        </div>
      )}
      <p role="status" aria-live="polite" className={`font-medium text-ink-soft ${quietCount === 'always' ? 'sr-only' : quietCount === 'phone' ? 'max-md:sr-only' : ''}`}>
        {es.explore.count(resultCount)}
      </p>
    </div>
  );
}
