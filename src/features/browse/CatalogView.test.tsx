import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { createSessionStore, type SessionStore } from '../../session/sessionStore';
import { createFavoriteService } from '../../services/favoriteService';
import { BrowseLayout } from './BrowseLayout';
import { CatalogView } from './CatalogView';

let db: Persistence;
let session: SessionStore;

const VIEWS = [
  { id: 'catalog', to: '/explorar/catalogo', enabled: true },
  { id: 'cards', to: '/explorar/exploracion', enabled: false },
  { id: 'map', to: '/explorar/mapa', enabled: false },
] as const;

function renderCatalog(userId = 'usr-marta') {
  session.setUserId(userId);
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={['/explorar/catalogo']}>
          <Routes>
            <Route path="/explorar" element={<BrowseLayout views={VIEWS} petPath={(id) => `/mascotas/${id}`} catalogPath="/explorar/catalogo" requestsPath="/mis-solicitudes" />}>
              <Route path="catalogo" element={<CatalogView favorites={createFavoriteService(db)} />} />
            </Route>
            <Route path="/mascotas/:id" element={<p>Perfil</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

const cards = () => screen.getAllByRole('article');

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  session = createSessionStore(new MemoryAdapter());
});

describe('catalog (RF-008, RN-005)', () => {
  it('shows the 10 available pets of a user with none of their own (12 minus 2 unavailable)', () => {
    renderCatalog();
    expect(cards()).toHaveLength(10);
    expect(screen.getByText(es.explore.count(10))).toBeInTheDocument();
  });

  it('hides the user\'s own pets (D-28)', () => {
    renderCatalog('usr-ana');
    // Ana owns 4 pets, 1 unavailable: 12 - 2 unavailable - 3 own available = 7
    expect(cards()).toHaveLength(7);
    expect(screen.queryByText('Luna')).not.toBeInTheDocument();
  });

  it('removes a pet that another tab marks unavailable, without reloading', () => {
    renderCatalog();
    const rocky = db.pets.getById('pet-rocky')!;
    act(() => {
      db.pets.update('pet-rocky', { available: false }, rocky.version, 'usr-luis');
    });
    expect(cards()).toHaveLength(9);
    expect(screen.queryByText('Rocky')).not.toBeInTheDocument();
  });

  it('opens the profile from a card', async () => {
    renderCatalog();
    await userEvent.click(screen.getByRole('button', { name: /^Rocky/ }));
    expect(screen.getByText('Perfil')).toBeInTheDocument();
  });

  it('never renders a contact (RN-006, RNF-001)', () => {
    renderCatalog();
    for (const pet of db.pets.get()) {
      if (pet.contact.phone) expect(document.body.textContent).not.toContain(pet.contact.phone);
    }
  });

  it('marks and unmarks a favorite from the card (RF-013)', async () => {
    renderCatalog();
    const heart = screen.getByRole('button', { name: es.ui.likeName('Rocky') });
    expect(heart).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(heart);
    expect(db.favorites.get().some((f) => f.userId === 'usr-marta' && f.petId === 'pet-rocky')).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: es.ui.unlikeName('Rocky') }));
    expect(db.favorites.get().some((f) => f.userId === 'usr-marta' && f.petId === 'pet-rocky')).toBe(false);
  });

  it('shows the seeded favorites of the user as pressed hearts', () => {
    renderCatalog();
    expect(screen.getAllByRole('button', { pressed: true })).toHaveLength(2); // Luna and Mia
  });
});

describe('filters (RF-012, CA-009)', () => {
  it('combines species, life stage and zone with "and"', async () => {
    renderCatalog();
    await userEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // filters open in a dialog
    await userEvent.click(screen.getByRole('radio', { name: /^Gato/ }));
    expect(cards()).toHaveLength(4); // mia, simba, pelusa, michi
    await userEvent.click(screen.getByRole('radio', { name: /^Senior/ }));
    expect(cards()).toHaveLength(1);
    expect(within(cards()[0]!).getByText('Pelusa')).toBeInTheDocument();
  });

  it('filters by zone and shows the active filter as a removable chip', async () => {
    renderCatalog();
    await userEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // filters open in a dialog
    await userEvent.type(screen.getByRole('combobox', { name: es.explore.filters.zone }), 'sarco');
    await userEvent.click(screen.getAllByRole('option')[0]!);
    const chips = screen.getByRole('list', { name: es.explore.filters.active });
    expect(within(chips).getAllByRole('listitem')).toHaveLength(1);
    expect(cards().length).toBeGreaterThan(0);
    await userEvent.click(within(chips).getByRole('button'));
    expect(cards()).toHaveLength(10);
  });

  it('shows «Sin resultados» with an action that clears the filters', async () => {
    renderCatalog();
    await userEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // filters open in a dialog
    await userEvent.click(screen.getByRole('radio', { name: /^Gato/ }));
    await userEvent.type(screen.getByRole('combobox', { name: es.explore.filters.zone }), 'albarrancho');
    await userEvent.click(screen.getAllByRole('option')[0]!);
    expect(screen.getByRole('heading', { name: es.explore.noResultsTitle })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: es.explore.filters.clearAll }));
    expect(cards()).toHaveLength(10);
  });

  it('keeps the filters in this tab across a reload', async () => {
    const first = renderCatalog();
    await userEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // filters open in a dialog
    await userEvent.click(screen.getByRole('radio', { name: /^Gato/ }));
    first.unmount();
    renderCatalog();
    expect(cards()).toHaveLength(4);
  });

  it('lists newest first', () => {
    renderCatalog();
    const newest = [...db.pets.get()].filter((p) => p.available && p.ownerId !== 'usr-marta').sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]!;
    expect(within(cards()[0]!).getByText(newest.name)).toBeInTheDocument();
  });
});
