import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import type { PetService } from '../../services';
import { createPetService } from '../../services/petService';
import { createPhotoService } from '../../services/photoService';
import { createSessionStore } from '../../session/sessionStore';
import { EditPetPage } from './EditPetPage';
import { MyPetsPage } from './MyPetsPage';

let db: Persistence;
let service: PetService;

const userId = (name: string) => db.users.get().find((u) => u.name === name)!.id;
const lunaPhotos = () => db.photos.get().filter((p) => p.petId === 'pet-luna');

function renderEditor(name = 'Ana Flores', petId = 'pet-luna') {
  const session = createSessionStore(new MemoryAdapter());
  session.setUserId(userId(name));
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={[`/mis-mascotas/${petId}/editar`]}>
          <Routes>
            <Route path="/mis-mascotas/:id/editar" element={<EditPetPage myPetsPath="/mis-mascotas" service={service} />} />
            <Route
              path="/mis-mascotas"
              element={<MyPetsPage publishPath="/publicar" editPath={(id) => `/mis-mascotas/${id}/editar`} requestsPath={(id) => `/mis-mascotas/${id}/solicitudes`} service={service} />}
            />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

/** What "another tab" does: saves the same pet through its own service. */
function saveFromAnotherTab(description: string) {
  const luna = db.pets.getById('pet-luna')!;
  const keep = lunaPhotos().map((p) => ({ kind: 'keep' as const, photoId: p.id }));
  const input = {
    name: luna.name, species: luna.species, lifeStage: luna.lifeStage, sex: luna.sex, description,
    zoneId: luna.zoneId, contactName: luna.contact.name, contactPhone: luna.contact.phone ?? '', contactEmail: luna.contact.email ?? '',
  };
  service.update(luna.ownerId, 'pet-luna', luna.version, input, keep);
}

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  service = createPetService(db, createPhotoService(db, { render: () => Promise.reject(new Error('unused')) }));
});

describe('EditPetPage (RF-005)', () => {
  it('opens with the current data and photos of the pet', () => {
    renderEditor();
    const luna = db.pets.getById('pet-luna')!;
    expect(screen.getByRole('heading', { name: 'Editar Luna' })).toBeInTheDocument();
    expect(screen.getByLabelText(/^Nombre \*/)).toHaveValue('Luna');
    expect(screen.getByLabelText(/^Descripción/)).toHaveValue(luna.description);
    expect(screen.getAllByRole('img')).toHaveLength(lunaPhotos().length);
    expect(screen.getByRole('radio', { name: 'Hembra' })).toBeChecked();
  });

  it('saves the changes, bumps the version and goes back to «Mis mascotas» with a notice', async () => {
    const before = db.pets.getById('pet-luna')!.version;
    renderEditor();
    const description = screen.getByLabelText(/^Descripción/);
    await userEvent.clear(description);
    await userEvent.type(description, 'Nueva descripción de Luna.');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByRole('heading', { name: 'Mis mascotas' })).toBeInTheDocument();
    expect(screen.getByText('Cambios de Luna guardados')).toBeInTheDocument();
    expect(db.pets.getById('pet-luna')).toMatchObject({ description: 'Nueva descripción de Luna.', version: before + 1 });
  });

  it('removes a photo, but never the last one', async () => {
    renderEditor();
    const total = lunaPhotos().length;
    for (let i = 0; i < total - 1; i++) {
      await userEvent.click(screen.getByRole('button', { name: 'Quitar la foto 1' }));
    }
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByRole('heading', { name: 'Mis mascotas' })).toBeInTheDocument();
    expect(lunaPhotos()).toHaveLength(1);
  });

  it('asks for at least one photo when all were removed (INV-06)', async () => {
    renderEditor();
    const total = lunaPhotos().length;
    for (let i = 0; i < total; i++) {
      await userEvent.click(screen.getByRole('button', { name: 'Quitar la foto 1' }));
    }
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(screen.getByText('Añade al menos una foto de tu mascota.')).toBeInTheDocument();
    expect(lunaPhotos()).toHaveLength(total);
  });

  it('reorders photos so the new first one becomes the cover', async () => {
    renderEditor();
    const [first, second] = lunaPhotos().sort((a, b) => a.order - b.order);
    await userEvent.click(screen.getByRole('button', { name: 'Mover la foto 2 antes' }));
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await screen.findByRole('heading', { name: 'Mis mascotas' });
    expect(db.photos.getById(second!.id)?.order).toBe(0);
    expect(db.photos.getById(first!.id)?.order).toBe(1);
  });

  it('does not offer another user\'s pet (RN-012)', () => {
    renderEditor('Luis Vargas');
    expect(screen.getByText('No encontramos esa mascota')).toBeInTheDocument();
    expect(screen.queryByLabelText(/^Nombre/)).not.toBeInTheDocument();
  });

  it('says so for a pet that does not exist', () => {
    renderEditor('Ana Flores', 'ghost');
    expect(screen.getByText('No encontramos esa mascota')).toBeInTheDocument();
  });
});

describe('concurrent edit (CA-017, RN-018)', () => {
  it('does not overwrite the other session\'s change and offers to load the current version', async () => {
    renderEditor();
    const description = screen.getByLabelText(/^Descripción/);
    await userEvent.clear(description);
    await userEvent.type(description, 'Mi texto de la segunda pestaña.');

    saveFromAnotherTab('Texto guardado antes por la primera pestaña.');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    const dialog = await screen.findByRole('dialog', { name: 'Este registro fue modificado en otra sesión' });
    expect(db.pets.getById('pet-luna')?.description).toBe('Texto guardado antes por la primera pestaña.');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Cargar versión actual' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^Descripción/)).toHaveValue('Texto guardado antes por la primera pestaña.');

    // With the current version loaded, saving works.
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByRole('heading', { name: 'Mis mascotas' })).toBeInTheDocument();
  });

  it('keeps what was typed when the user chooses to keep editing', async () => {
    renderEditor();
    const description = screen.getByLabelText(/^Descripción/);
    await userEvent.clear(description);
    await userEvent.type(description, 'Mi texto.');
    saveFromAnotherTab('Otro texto.');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Seguir editando' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText(/^Descripción/)).toHaveValue('Mi texto.');
    expect(db.pets.getById('pet-luna')?.description).toBe('Otro texto.');
  });

  it('does not move the base version when another tab changes the pet while the form is open', async () => {
    renderEditor();
    saveFromAnotherTab('Cambio ajeno.');
    // A re-render caused by the live data must not refresh the form silently.
    expect(screen.getByLabelText(/^Descripción/)).not.toHaveValue('Cambio ajeno.');
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});
