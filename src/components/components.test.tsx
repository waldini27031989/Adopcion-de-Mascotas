import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Cat } from 'lucide-react';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { EmptyState } from './EmptyState';
import { Field } from './Field';
import { IconButton } from './IconButton';
import { NoticeBadge } from './NoticeBadge';
import { PetCard } from './PetCard';
import { RadioChips } from './RadioChips';
import { Select } from './Select';
import { Skeleton } from './Skeleton';
import { StatusBadge } from './StatusBadge';
import { Switch } from './Switch';
import { TextLink } from './TextLink';
import { Textarea } from './Textarea';
import { Toast } from './Toast';
import type { PublicPet } from '../domain/views';

const pet: PublicPet = {
  id: 'p1',
  version: 1,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  updatedBy: 'system',
  ownerId: 'u1',
  name: 'Luna',
  species: 'cat',
  lifeStage: 'young',
  sex: 'female',
  description: 'Tranquila',
  zoneId: 'z1',
  size: null,
  vaccinated: null,
  sterilized: null,
  goodWithKids: null,
  goodWithPets: null,
  available: true,
};
const photo = { src: '/luna.jpg', alt: 'Luna, gata joven en Sarco' };

describe('StatusBadge', () => {
  it.each([
    ['available', 'Disponible'],
    ['unavailable', 'No disponible'],
    ['pending', 'Pendiente'],
    ['accepted', 'Aceptada'],
    ['rejected', 'Rechazada'],
  ] as const)('shows the %s state as text, not only color', (status, label) => {
    render(<StatusBadge status={status} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });
});

describe('NoticeBadge', () => {
  it('renders nothing when there is nothing new', () => {
    const { container } = render(<NoticeBadge count={0} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('spells the count out for screen readers', () => {
    render(<NoticeBadge count={2} />);
    expect(screen.getByText('2 avisos nuevos')).toBeInTheDocument();
  });

  it('caps the visible number at 99+', () => {
    render(<NoticeBadge count={120} />);
    expect(screen.getByText('99+')).toBeInTheDocument();
  });
});

describe('IconButton', () => {
  it('is named by its label and reports its pressed state', () => {
    render(<IconButton variant="like" label="Me gusta" pressed />);
    expect(screen.getByRole('button', { name: 'Me gusta', pressed: true })).toBeInTheDocument();
  });

  it('calls onClick', async () => {
    const onClick = vi.fn();
    render(<IconButton variant="pass" label="Pasar" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Pasar' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('TextLink', () => {
  it('marks the current page with aria-current', () => {
    render(
      <MemoryRouter initialEntries={['/explorar']}>
        <TextLink to="/explorar" variant="nav">
          Explorar
        </TextLink>
        <TextLink to="/otra" variant="nav">
          Otra
        </TextLink>
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: 'Explorar' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Otra' })).not.toHaveAttribute('aria-current');
  });
});

describe('form controls', () => {
  it('ties the error of a Field to its input', () => {
    render(<Field label="Nombre" error="Obligatorio" />);
    const input = screen.getByLabelText('Nombre');
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription('Obligatorio');
  });

  it('ties the hint and error of a Textarea to it', () => {
    render(<Textarea label="Descripción" hint="Máximo 500" error="Muy largo" />);
    expect(screen.getByLabelText('Descripción')).toHaveAccessibleDescription('Máximo 500 Muy largo');
  });

  it('lets a Select choose an option', async () => {
    const onChange = vi.fn();
    render(
      <Select
        label="Zona"
        placeholder="Elige"
        options={[{ value: 'a', label: 'Sarco' }]}
        onChange={(event) => onChange(event.target.value)}
      />,
    );
    await userEvent.selectOptions(screen.getByLabelText('Zona'), 'Sarco');
    expect(onChange).toHaveBeenCalledWith('a');
  });

  it('selects one RadioChips option at a time', async () => {
    function Harness() {
      const [value, setValue] = useState('');
      return (
        <RadioChips
          label="Sexo"
          value={value}
          onChange={setValue}
          options={[
            { value: 'male', label: 'Macho' },
            { value: 'female', label: 'Hembra' },
          ]}
        />
      );
    }
    render(<Harness />);
    await userEvent.click(screen.getByLabelText('Hembra'));
    expect(screen.getByLabelText('Hembra')).toBeChecked();
    expect(screen.getByLabelText('Macho')).not.toBeChecked();
    expect(screen.getByRole('group', { name: 'Sexo' })).toBeInTheDocument();
  });

  it('toggles a Switch', async () => {
    const onChange = vi.fn();
    render(<Switch label="Disponible" checked={false} onChange={onChange} />);
    await userEvent.click(screen.getByRole('switch', { name: 'Disponible' }));
    expect(onChange).toHaveBeenCalledWith(true);
  });
});

describe('EmptyState, Skeleton and Toast', () => {
  it('shows title, text and action in an EmptyState', () => {
    render(<EmptyState icon={Cat} title="Sin resultados" text="Prueba otros filtros" action={<button>Limpiar</button>} />);
    expect(screen.getByRole('heading', { name: 'Sin resultados' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpiar' })).toBeInTheDocument();
  });

  it('hides the Skeleton from assistive technology', () => {
    const { container } = render(<Skeleton variant="tarjeta" />);
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
  });

  it('announces an error Toast as an alert and runs its action', async () => {
    const onClick = vi.fn();
    render(<Toast tone="error" message="No se guardó" action={{ label: 'Reintentar', onClick }} />);
    expect(screen.getByRole('alert')).toHaveTextContent('No se guardó');
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe('PetCard', () => {
  it('shows name, summary, zone and the photo alt text', () => {
    render(<PetCard pet={pet} photo={photo} zoneLabel="Sarco" onOpen={() => {}} />);
    expect(screen.getByText('Luna')).toBeInTheDocument();
    expect(screen.getByText('Gato · Joven · Hembra')).toBeInTheDocument();
    expect(screen.getByText('Sarco')).toBeInTheDocument();
    expect(screen.getByAltText('Luna, gata joven en Sarco')).toBeInTheDocument();
  });

  it('opens the pet when the card is pressed', async () => {
    const onOpen = vi.fn();
    render(<PetCard pet={pet} photo={photo} zoneLabel="Sarco" onOpen={onOpen} />);
    await userEvent.click(screen.getByRole('button', { name: /Luna/ }));
    expect(onOpen).toHaveBeenCalledOnce();
  });

  it('shows availability only when the pet is not available, in the catalog', () => {
    const { rerender } = render(<PetCard pet={pet} photo={photo} zoneLabel="Sarco" onOpen={() => {}} />);
    expect(screen.queryByText('Disponible')).not.toBeInTheDocument();
    rerender(<PetCard pet={{ ...pet, available: false }} photo={photo} zoneLabel="Sarco" onOpen={() => {}} />);
    expect(screen.getByText('No disponible')).toBeInTheDocument();
  });

  it('shows a request status in list rows', () => {
    render(<PetCard pet={pet} photo={photo} zoneLabel="Sarco" variant="fila" status="pending" onOpen={() => {}} />);
    expect(screen.getByText('Pendiente')).toBeInTheDocument();
  });

  it('shows a placeholder when the pet has no photo', () => {
    render(<PetCard pet={pet} photo={null} zoneLabel="Sarco" onOpen={() => {}} />);
    expect(screen.getByText('Sin foto')).toBeInTheDocument();
  });

  it('keeps overlay controls outside the open button', () => {
    render(
      <PetCard pet={pet} photo={photo} zoneLabel="Sarco" onOpen={() => {}} actions={<IconButton variant="like" label="Me gusta" />} />,
    );
    expect(screen.getByRole('button', { name: 'Me gusta' }).closest('button:not([aria-label])')).toBeNull();
  });
});
