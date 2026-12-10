import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { toTitleCase } from '../domain/text';
import type { Zone } from '../domain/types';
import { es } from '../i18n/es';
import { controlClass, FieldShell } from './FieldShell';

const MAX_OPTIONS = 50;

interface ZoneComboboxProps {
  label: string;
  /** Id of the chosen zone, or "" when none. */
  value: string;
  onChange: (zoneId: string) => void;
  /** Zones matching the typed text (the catalog's accent-free search). */
  search: (query: string) => readonly Zone[];
  getZone: (zoneId: string) => Zone | undefined;
  hint?: string;
  error?: string;
  required?: boolean;
  name?: string;
  onBlur?: () => void;
}

/**
 * Search-as-you-type zone picker for the 453 zones (02 §7), following the ARIA combobox pattern:
 * arrow keys move, Enter picks, Escape closes (RNF-018). The text only counts once a zone is picked.
 */
export function ZoneCombobox({ label, value, onChange, search, getZone, hint, error, required, name, onBlur }: ZoneComboboxProps) {
  const listId = useId();
  // `null` means "show the chosen zone"; a string is what the user is typing.
  const [typed, setTyped] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const chosen = value ? getZone(value) : undefined;
  const shown = typed ?? (chosen ? toTitleCase(chosen.name) : '');
  const matches = useMemo(() => search(typed ?? ''), [search, typed]);
  const options = matches.slice(0, MAX_OPTIONS);
  const optionId = (index: number) => `${listId}-${index}`;

  function pick(zone: Zone) {
    onChange(zone.id);
    setTyped(null);
    setOpen(false);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (!open) setOpen(true);
      else setActive((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((index) => Math.max(index - 1, 0));
    } else if (event.key === 'Enter' && open) {
      event.preventDefault(); // do not submit the form while choosing
      const zone = options[active];
      if (zone) pick(zone);
    } else if (event.key === 'Escape' && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <FieldShell label={label} hint={hint} error={error} required={required}>
      {(control) => (
        <div className="relative">
          <input
            {...control}
            name={name}
            type="text"
            role="combobox"
            autoComplete="off"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && options[active] ? optionId(active) : undefined}
            placeholder={es.zone.placeholder}
            value={shown}
            onChange={(event) => {
              setTyped(event.target.value);
              setOpen(true);
              setActive(0);
              if (value) onChange(''); // editing the text drops the previous choice
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setOpen(true)}
            onBlur={() => {
              setOpen(false);
              onBlur?.();
            }}
            className={`${controlClass(error)} w-full`}
          />
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            hidden={!open}
            className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-control border-[1.5px] border-plum-300 bg-white shadow-lift"
          >
            {options.map((zone, index) => (
              <li
                key={zone.id}
                id={optionId(index)}
                role="option"
                aria-selected={index === active}
                // mousedown keeps the focus in the input, so blur does not close the list before the click lands
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => pick(zone)}
                className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 ${
                  index === active ? 'bg-plum-100' : ''
                }`}
              >
                <span className="font-medium">{toTitleCase(zone.name)}</span>
                <span className="text-sm text-ink-soft">{zone.municipality}</span>
              </li>
            ))}
            {options.length === 0 && <li className="px-3 py-3 text-ink-soft">{es.zone.empty}</li>}
            {matches.length > MAX_OPTIONS && <li className="px-3 py-2 text-sm text-ink-soft">{es.zone.more}</li>}
          </ul>
          <p role="status" className="sr-only">
            {open ? es.zone.count(matches.length) : ''}
          </p>
        </div>
      )}
    </FieldShell>
  );
}
