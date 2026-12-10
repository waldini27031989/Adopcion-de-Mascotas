import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { DomainError } from '../../domain/errors';
import { es } from '../../i18n/es';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import { createAdoptionService } from '../../services/adoptionService';
import type { PetService } from '../../services';
import { createPetService } from '../../services/petService';
import { createPhotoService } from '../../services/photoService';
import { createSessionStore } from '../../session/sessionStore';
import { MyPetsPage } from './MyPetsPage';

let db: Persistence;
let service: PetService;

const userId = (name: string) => db.users.get().find((u) => u.name === name)!.id;

function renderAs(name: string, petService: PetService = service) {
  const session = createSessionStore(new MemoryAdapter());
  session.setUserId(userId(name));
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={['/mis-mascotas']}>
          <Routes>
            <Route
              path="/mis-mascotas"
              element={<MyPetsPage publishPath="/publicar" editPath={(id) => `/mis-mascotas/${id}/editar`} requestsPath={(id) => `/mis-mascotas/${id}/solicitudes`} service={petService} />}
            />
            <Route path="/publicar" element={<p>Pantalla de publicar</p>} />
            <Route path="/mis-mascotas/:id/editar" element={<p>Pantalla de editar</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

const pendingRequest = (petId: string, requesterId: string) =>
  db.requests.create(
    { petId, requesterId, status: 'pending', message: null, closeReason: null, resolvedAt: null, seenByOwner: false, seenByRequester: true },
    requesterId,
  );

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  service = createPetService(db, createPhotoService(db, { render: () => Promise.reject(new Error('unused')) }));
});

describe('MyPetsPage list (RF-007)', () => {
  it('shows every pet of the user, available or not, and no one else\'s', () => {
    renderAs('Ana Flores');
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.getByRole('switch', { name: 'Disponible: Luna' })).toBeChecked();
    expect(screen.getByRole('switch', { name: 'No disponible: Nina' })).not.toBeChecked();
    expect(screen.queryByText('Rocky')).not.toBeInTheDocument();
  });

  it('shows the pending requests of each pet', () => {
    renderAs('Luis Vargas');
    const rocky = screen.getByRole('switch', { name: 'Disponible: Rocky' }).closest('li') as HTMLElement;
    expect(within(rocky).getByText('1 solicitud pendiente')).toBeInTheDocument();
    const toby = screen.getByRole('switch', { name: 'Disponible: Toby' }).closest('li') as HTMLElement;
    expect(within(toby).getByText('Sin solicitudes pendientes')).toBeInTheDocument();
  });

  it('puts the newest pet first', () => {
    const ana = userId('Ana Flores');
    db.pets.create({ ...db.pets.getById('pet-luna')!, ownerId: ana, name: 'Recién llegada' }, ana);
    renderAs('Ana Flores');
    expect(within(screen.getAllByRole('listitem')[0]!).getByText('Recién llegada')).toBeInTheDocument();
  });

  it('offers to publish the first pet when there are none', async () => {
    renderAs('Pablo Soliz');
    expect(screen.getByText('Aún no publicaste ninguna mascota')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Publicar mi primera mascota' }));
    expect(screen.getByText('Pantalla de publicar')).toBeInTheDocument();
  });

  it('opens the editor from the pet', async () => {
    renderAs('Ana Flores');
    await userEvent.click(screen.getAllByRole('link', { name: 'Editar' })[0]!);
    expect(screen.getByText('Pantalla de editar')).toBeInTheDocument();
  });
});

describe('availability switch (RF-006; RN-010)', () => {
  it('changes a pet without pending requests at once, and back', async () => {
    renderAs('Ana Flores');
    await userEvent.click(screen.getByRole('switch', { name: 'Disponible: Luna' }));
    expect(db.pets.getById('pet-luna')?.available).toBe(false);
    expect(screen.getByRole('switch', { name: 'No disponible: Luna' })).not.toBeChecked();
    expect(screen.getByText('Luna ya no está disponible')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('switch', { name: 'No disponible: Luna' }));
    expect(db.pets.getById('pet-luna')?.available).toBe(true);
    expect(screen.getByText('Luna vuelve a estar disponible')).toBeInTheDocument();
  });

  it('warns how many pending requests will close and waits for confirmation (CA-004)', async () => {
    pendingRequest('pet-rocky', userId('Marta Rojas'));
    renderAs('Luis Vargas');
    await userEvent.click(screen.getByRole('switch', { name: 'Disponible: Rocky' }));

    const dialog = screen.getByRole('dialog', { name: '¿Marcar a Rocky como no disponible?' });
    expect(within(dialog).getByText(/Se cerrarán 2 solicitudes pendientes/)).toBeInTheDocument();
    expect(db.pets.getById('pet-rocky')?.available).toBe(true); // nothing yet

    await userEvent.click(within(dialog).getByRole('button', { name: 'Sí, marcar no disponible' }));
    expect(db.pets.getById('pet-rocky')?.available).toBe(false);
    const closed = db.requests.get().filter((r) => r.petId === 'pet-rocky');
    expect(closed.every((r) => r.status === 'rejected' && r.closeReason === 'pet_unavailable')).toBe(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('leaves everything as it was when the confirmation is cancelled', async () => {
    renderAs('Luis Vargas');
    await userEvent.click(screen.getByRole('switch', { name: 'Disponible: Rocky' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(db.pets.getById('pet-rocky')?.available).toBe(true);
    expect(db.requests.get().find((r) => r.petId === 'pet-rocky')?.status).toBe('pending');
    expect(screen.getByRole('switch', { name: 'Disponible: Rocky' })).toBeChecked();
  });

  it('closes the confirmation with Escape without changing anything', async () => {
    renderAs('Luis Vargas');
    await userEvent.click(screen.getByRole('switch', { name: 'Disponible: Rocky' }));
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(db.pets.getById('pet-rocky')?.available).toBe(true);
  });

  it('tells when the pet was changed in another session (RN-018)', async () => {
    const stale: PetService = {
      ...service,
      setAvailability: () => {
        throw new DomainError('version_conflict');
      },
    };
    renderAs('Ana Flores', stale);
    await userEvent.click(screen.getByRole('switch', { name: 'Disponible: Luna' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Este registro fue modificado en otra sesión');
  });
});

describe('received requests entry points (RF-015)', () => {
  it('shows the unseen count and a link to the requests of each pet', () => {
    createAdoptionService(db).request(userId('Pablo Soliz'), db.pets.get().find((p) => p.name === 'Luna')!.id);
    renderAs('Ana Flores');
    const card = screen.getByRole('link', { name: es.myPets.viewRequestsFor('Luna') });
    expect(card).toHaveAttribute('href', expect.stringMatching(/\/solicitudes$/));
    expect(screen.getByText(es.ui.noticeCount(1))).toBeInTheDocument();
  });
});
