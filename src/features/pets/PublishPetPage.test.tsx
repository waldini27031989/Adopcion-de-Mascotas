import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { DomainError } from '../../domain/errors';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import { createPetService } from '../../services/petService';
import { createPhotoService } from '../../services/photoService';
import type { PetService } from '../../services';
import { createSessionStore } from '../../session/sessionStore';
import { MyPetsPage } from './MyPetsPage';
import { PublishPetPage } from './PublishPetPage';

// jsdom has no canvas: the shrinking step answers with a tiny image.
vi.mock('../../lib/canvasImageProcessor', () => ({
  canvasImageProcessor: { render: async () => ({ toDataUrl: () => 'data:image/jpeg;base64,AAAA' }) },
}));

let db: Persistence;
let service: PetService;

function renderPage(petService: PetService = service) {
  const session = createSessionStore(new MemoryAdapter());
  const ana = db.users.get().find((u) => u.name === 'Ana Flores');
  session.setUserId(ana?.id ?? '');
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={['/publicar']}>
          <Routes>
            <Route path="/publicar" element={<PublishPetPage myPetsPath="/mis-mascotas" service={petService} />} />
            <Route path="/mis-mascotas" element={<MyPetsPage publishPath="/publicar" editPath={(id) => `/mis-mascotas/${id}/editar`} requestsPath={(id) => `/mis-mascotas/${id}/solicitudes`} service={service} />} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

async function fillAndAttachPhoto(name = 'Pipo', description = 'Juguetón y cariñoso.') {
  await userEvent.type(screen.getByLabelText(/^Nombre \*/), name);
  await userEvent.click(screen.getByRole('radio', { name: 'Gato' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Joven' }));
  await userEvent.click(screen.getByRole('radio', { name: 'Macho' }));
  await userEvent.type(screen.getByLabelText(/^Descripción/), description);
  await userEvent.type(screen.getByRole('combobox', { name: /Zona/ }), 'albarrancho');
  await userEvent.click((await screen.findAllByRole('option'))[0] as HTMLElement);
  const file = new File([new Uint8Array(10)], 'pipo.png', { type: 'image/png' });
  await userEvent.upload(document.querySelector('input[type="file"]') as HTMLInputElement, file);
  await screen.findByRole('img');
}

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  service = createPetService(db, createPhotoService(db, { render: () => Promise.reject(new Error('unused')) }));
});

describe('PublishPetPage (RF-004)', () => {
  it('proposes the contact from the profile of the user (D-26)', () => {
    renderPage();
    expect(screen.getByLabelText(/^Nombre de contacto/)).toHaveValue('Ana Flores');
    const ana = db.users.get().find((u) => u.name === 'Ana Flores');
    expect(screen.getByLabelText('Teléfono')).toHaveValue(ana?.phone ?? '');
  });

  it('publishes a complete pet, shows it as available and confirms with a notice', async () => {
    renderPage();
    await fillAndAttachPhoto();
    await userEvent.click(screen.getByRole('button', { name: 'Publicar mascota' }));

    expect(await screen.findByRole('heading', { name: 'Mis mascotas' })).toBeInTheDocument();
    expect(screen.getByText('Pipo ya está publicada')).toBeInTheDocument();
    const pet = db.pets.get().find((p) => p.name === 'Pipo');
    expect(pet).toMatchObject({ available: true, species: 'cat', zoneId: 'cochabamba--albarrancho' });
    expect(db.photos.get().filter((p) => p.petId === pet?.id)).toHaveLength(1);
  });

  it('on an empty submit, lists what is missing, focuses the first problem and saves nothing (RN-015)', async () => {
    const before = db.pets.get().length;
    renderPage();
    await userEvent.clear(screen.getByLabelText(/^Nombre de contacto/));
    await userEvent.click(screen.getByRole('button', { name: 'Publicar mascota' }));

    expect(screen.getByText('Revisa los campos marcados.')).toBeInTheDocument();
    expect(screen.getByText('Añade al menos una foto de tu mascota.')).toBeInTheDocument();
    expect(screen.getByText('Escribe un nombre para la mascota.')).toBeInTheDocument();
    expect(screen.getByText('Elige la especie.')).toBeInTheDocument();
    expect(screen.getByText('Elige la zona donde está la mascota.')).toBeInTheDocument();
    expect(screen.getByText('Escribe el nombre de contacto.')).toBeInTheDocument();
    // First problem in page order is the photos section.
    expect(screen.getByRole('button', { name: 'Añadir fotos' })).toHaveFocus();
    expect(db.pets.get()).toHaveLength(before);
  });

  it('shows a field error when leaving the field, before any submit', async () => {
    renderPage();
    const name = screen.getByLabelText(/^Nombre \*/);
    await userEvent.click(name);
    await userEvent.tab();
    expect(screen.getByText('Escribe un nombre para la mascota.')).toBeInTheDocument();
    expect(screen.queryByText('Elige la especie.')).not.toBeInTheDocument();
  });

  it('shows text with markup literally and never runs it (CA-022, RNF-004)', async () => {
    renderPage();
    const markup = '<img src=x onerror=alert(1)>';
    await fillAndAttachPhoto(markup, '<script>alert(1)</script>');
    await userEvent.click(screen.getByRole('button', { name: 'Publicar mascota' }));

    expect(await screen.findByText(`${markup} ya está publicada`)).toBeInTheDocument();
    expect(document.querySelector('img[src="x"]')).toBeNull();
    expect(document.querySelector('script')).toBeNull();
    expect(db.pets.get().find((p) => p.description === '<script>alert(1)</script>')).toBeDefined();
  });

  it('when there is no room, explains it, keeps what was typed and saves nothing (CA-019, RNF-033)', async () => {
    const full: PetService = {
      ...service,
      publish: () => {
        throw new DomainError('storage_full');
      },
    };
    renderPage(full);
    await fillAndAttachPhoto();
    await userEvent.click(screen.getByRole('button', { name: 'Publicar mascota' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('No hay espacio para guardar estas fotos');
    expect(screen.getByLabelText(/^Nombre \*/)).toHaveValue('Pipo');
    expect(screen.getAllByRole('img')).toHaveLength(1);
    expect(screen.getByRole('heading', { name: 'Publicar una mascota' })).toBeInTheDocument();
  });
});
