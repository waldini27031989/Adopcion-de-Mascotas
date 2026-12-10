import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { normalizeText, toTitleCase } from '../domain/text';
import type { Zone } from '../domain/types';
import { ZoneCombobox } from './ZoneCombobox';

// Fake catalog: the component only knows the two functions it is given (it must not import data/).
const ZONES: Zone[] = [
  ...['ALBARRANCHO', 'URKUPIÑA', 'SARCO'].map((name) => zone(name)),
  ...Array.from({ length: 60 }, (_, i) => zone(`VILLA ${i}`)),
];
function zone(name: string): Zone {
  return { id: `cochabamba--${normalizeText(name).replace(/\s+/g, '-')}`, name, municipality: 'Cochabamba', province: 'Cercado', lat: -17.4, lng: -66.1 };
}
const searchZones = (query: string) => {
  const q = normalizeText(query);
  return ZONES.filter((z) => normalizeText(z.name).includes(q));
};
const getZoneById = (id: string) => ZONES.find((z) => z.id === id);

function Harness({ onPick }: { onPick?: (id: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <ZoneCombobox
      label="Zona"
      value={value}
      onChange={(id) => {
        setValue(id);
        onPick?.(id);
      }}
      search={searchZones}
      getZone={getZoneById}
    />
  );
}

describe('ZoneCombobox', () => {
  it('finds zones without typing accents and picks one with the mouse', async () => {
    render(<Harness />);
    const input = screen.getByRole('combobox', { name: 'Zona' });
    await userEvent.type(input, 'urkupina');
    const options = await screen.findAllByRole('option');
    expect(options.length).toBeGreaterThan(0);
    await userEvent.click(options[0] as HTMLElement);
    expect(input).toHaveValue('Urkupiña');
    expect(screen.queryByRole('option')).not.toBeInTheDocument();
  });

  it('works with the keyboard: arrows move, Enter picks, Escape closes', async () => {
    const picked: string[] = [];
    render(<Harness onPick={(id) => picked.push(id)} />);
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'villa');
    expect(input).toHaveAttribute('aria-expanded', 'true');
    const firstId = searchZones('villa')[0]?.id;
    expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getAllByRole('option')[1]).toHaveAttribute('aria-selected', 'true');
    expect(input.getAttribute('aria-activedescendant')).toBe(screen.getAllByRole('option')[1]?.id);
    await userEvent.keyboard('{ArrowUp}{Enter}');
    expect(picked).toEqual([firstId]);
    expect(input).toHaveValue(toTitleCase(getZoneById(firstId ?? '')?.name ?? ''));

    await userEvent.clear(input);
    await userEvent.type(input, 'sar');
    await userEvent.keyboard('{Escape}');
    expect(input).toHaveAttribute('aria-expanded', 'false');
  });

  it('drops the chosen zone when the text is edited, and offers no zone that does not exist', async () => {
    const picked: string[] = [];
    render(<Harness onPick={(id) => picked.push(id)} />);
    const input = screen.getByRole('combobox');
    await userEvent.type(input, 'albarrancho{Enter}');
    await userEvent.type(input, 'x');
    expect(picked.at(-1)).toBe('');
    expect(await screen.findByText('No encontramos esa zona.')).toBeInTheDocument();
  });

  it('limits the list and says so when there are more zones', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('combobox'));
    expect(screen.getAllByRole('option')).toHaveLength(50);
    expect(screen.getByText('Hay más zonas: sigue escribiendo para acotar.')).toBeInTheDocument();
  });
});
