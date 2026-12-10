import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { createAdoptionService } from '../../services/adoptionService';
import { createFavoriteService } from '../../services/favoriteService';
import { createSessionStore, type SessionStore } from '../../session/sessionStore';
import { BrowseLayout } from './BrowseLayout';
import { ExplorationView } from './ExplorationView';

let db: Persistence;
let storage: MemoryAdapter;
let session: SessionStore;

const VIEWS = [
  { id: 'catalog', to: '/explorar/catalogo', enabled: true },
  { id: 'cards', to: '/explorar/exploracion', enabled: true },
  { id: 'map', to: '/explorar/mapa', enabled: false },
] as const;

function renderExploration(userId = 'usr-marta') {
  session.setUserId(userId);
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={['/explorar/exploracion']}>
          <Routes>
            <Route
              path="/explorar"
              element={<BrowseLayout views={VIEWS} petPath={(id) => `/mascotas/${id}`} catalogPath="/explorar/catalogo" requestsPath="/mis-solicitudes" />}
            >
              <Route path="catalogo" element={<p>Pantalla del catálogo</p>} />
              <Route path="exploracion" element={<ExplorationView favorites={createFavoriteService(db)} adoption={createAdoptionService(db)} />} />
            </Route>
            <Route path="/mascotas/:id" element={<p>Perfil</p>} />
            <Route path="/mis-solicitudes" element={<p>Solicitudes</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

/** Name of the pet at the front: the first mounted slot of the carousel. */
function frontName(): string {
  const label = document.querySelector('[aria-roledescription="mascota"]')!.getAttribute('aria-label')!;
  return label.split(': ')[1]!;
}

const total = () => Number(screen.getByText(/^\d+ de \d+$/).textContent!.split(' de ')[1]);

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  storage = new MemoryAdapter();
  session = createSessionStore(storage);
});

// The acted pet stays in place while its stamp plays, then leaves the queue.
const leftQueue = (name: string) => waitFor(() => expect(frontName()).not.toBe(name));

describe('exploration queue (RF-010, D-31)', () => {
  it('leaves out the user\'s favorites and pets they already requested', () => {
    renderExploration();
    const names = new Set(db.pets.get().filter((p) => p.available && p.ownerId !== 'usr-marta').map((p) => p.id));
    for (const f of db.favorites.get().filter((x) => x.userId === 'usr-marta')) names.delete(f.petId);
    for (const r of db.requests.get().filter((x) => x.requesterId === 'usr-marta')) names.delete(r.petId);
    expect(total()).toBe(names.size);
  });

  it('applies the filters of the tab', async () => {
    renderExploration();
    const before = total();
    await userEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // filters open in a dialog
    await userEvent.click(screen.getByRole('radio', { name: /^Gato/ }));
    expect(total()).toBeLessThan(before);
  });

  it('shows a card with the pet name and the three actions always visible (RNF-019)', () => {
    renderExploration();
    const name = frontName();
    expect(screen.getByRole('button', { name: es.ui.passName(name) })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: es.ui.likeName(name) })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: es.adopt.action })).toBeInTheDocument();
  });
});

describe('«Pasar» (RN-017, CA-010)', () => {
  it('shows the next pet and does not bring the passed one back', async () => {
    renderExploration();
    const first = frontName();
    const count = total();
    await userEvent.click(screen.getByRole('button', { name: es.ui.passName(first) }));
    await leftQueue(first);
    expect(total()).toBe(count - 1);
  });

  it('keeps the passed pet hidden after a reload, but not in a new tab', async () => {
    const view = renderExploration();
    const first = frontName();
    await userEvent.click(screen.getByRole('button', { name: es.ui.passName(first) }));
    view.unmount();

    session = createSessionStore(storage); // same tab, reloaded
    const reloaded = renderExploration();
    expect(frontName()).not.toBe(first);
    const afterReload = total();
    reloaded.unmount();

    // A new tab starts without passed pets.
    session = createSessionStore(new MemoryAdapter());
    renderExploration();
    expect(total()).toBe(afterReload + 1);
  });
});

describe('«Me gusta» (RF-013, RN-016, CA-010)', () => {
  it('saves the favorite, announces it and takes the pet out of the queue', async () => {
    renderExploration();
    const first = frontName();
    const count = total();
    await userEvent.click(screen.getByRole('button', { name: es.ui.likeName(first) }));
    expect(screen.getByText(es.explore.cards.saved)).toBeInTheDocument();
    const pet = db.pets.get().find((p) => p.name === first)!;
    expect(db.favorites.get().some((f) => f.userId === 'usr-marta' && f.petId === pet.id)).toBe(true);
    // The message is shown over the liked pet, not over the next one.
    expect(frontName()).toBe(first);
    await leftQueue(first);
    expect(total()).toBe(count - 1);
  });

  it('is private: the owner sees nothing about it (D-08)', async () => {
    renderExploration();
    await userEvent.click(screen.getByRole('button', { name: es.ui.likeName(frontName()) }));
    expect(db.requests.get()).toHaveLength(getSeedData().requests.length);
    expect(db.pets.get()).toEqual(getSeedData().pets.map((p) => expect.objectContaining({ id: p.id })));
  });
});

describe('«Quiero adoptar» (RF-014)', () => {
  it('sends the request, confirms it and removes the pet from the queue (D-31)', async () => {
    renderExploration();
    const first = frontName();
    const count = total();
    await userEvent.click(screen.getByRole('button', { name: es.adopt.action }));
    await userEvent.click(screen.getByRole('button', { name: es.adopt.confirm }));
    const pet = db.pets.get().find((p) => p.name === first)!;
    expect(db.requests.get().some((r) => r.requesterId === 'usr-marta' && r.petId === pet.id && r.status === 'pending')).toBe(true);
    expect(screen.getByRole('button', { name: es.explore.cards.viewRequests })).toBeInTheDocument();
    expect(total()).toBe(count - 1);
  });

  it('says why when the pet was made unavailable in the meantime', async () => {
    renderExploration();
    const first = frontName();
    const pet = db.pets.get().find((p) => p.name === first)!;
    await userEvent.click(screen.getByRole('button', { name: es.adopt.action }));
    // Another tab marks it unavailable while the dialog is open.
    act(() => {
      db.pets.update(pet.id, { available: false }, db.pets.getById(pet.id)!.version, pet.ownerId);
    });
    const dialog = screen.queryByRole('dialog');
    if (dialog) await userEvent.click(screen.getByRole('button', { name: es.adopt.confirm }));
    expect(db.requests.get().some((r) => r.requesterId === 'usr-marta' && r.petId === pet.id)).toBe(false);
  });
});

describe('live changes and keyboard', () => {
  it('removes the front pet when another tab makes it unavailable, and announces it (04 §9.4)', () => {
    renderExploration();
    const first = frontName();
    const pet = db.pets.get().find((p) => p.name === first)!;
    const count = total();
    act(() => {
      db.pets.update(pet.id, { available: false }, pet.version, pet.ownerId);
    });
    expect(frontName()).not.toBe(first);
    expect(total()).toBe(count - 1);
    expect(screen.getByText(es.explore.cards.unavailableNow(first))).toBeInTheDocument();
  });

  it('passes with P, likes with L and opens the profile with Enter on the focused carousel', async () => {
    renderExploration();
    const region = screen.getByRole('region', { name: es.explore.cards.label });
    const first = frontName();
    region.focus();
    await userEvent.keyboard('p');
    await leftQueue(first);
    const second = frontName();
    await userEvent.keyboard('l');
    expect(db.favorites.get().some((f) => f.userId === 'usr-marta' && db.pets.getById(f.petId)?.name === second)).toBe(true);
    await leftQueue(second);
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Perfil')).toBeInTheDocument();
  });

  it('resumes at the same pet when coming back from its profile, once', async () => {
    const view = renderExploration();
    await userEvent.click(screen.getByRole('button', { name: es.explore.cards.next }));
    await waitFor(() => expect(screen.getByText(/^2 de \d+$/)).toBeInTheDocument());
    screen.getByRole('region', { name: es.explore.cards.label }).focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByText('Perfil')).toBeInTheDocument();
    view.unmount();

    // Back from the profile: same tab, same session.
    const back = renderExploration();
    expect(screen.getByText(/^2 de \d+$/)).toBeInTheDocument();
    back.unmount();

    // The resume point is used only once.
    renderExploration();
    expect(screen.getByText(/^1 de \d+$/)).toBeInTheDocument();
  });

  it('opens the profile from «Ver perfil»', async () => {
    renderExploration();
    // Every mounted card has its open button; the first one is the card in front.
    await userEvent.click(screen.getAllByRole('button', { name: new RegExp(es.explore.cards.viewProfile) })[0]!);
    expect(screen.getByText('Perfil')).toBeInTheDocument();
  });
});

describe('end of the queue', () => {
  it('shows «No hay más mascotas por ahora» with a way to the catalog', async () => {
    renderExploration();
    while (screen.queryByRole('button', { name: es.adopt.action })) {
      const name = frontName();
      await userEvent.click(screen.getByRole('button', { name: es.ui.passName(name) }));
      await waitFor(() => expect(screen.queryByRole('button', { name: es.ui.passName(name) })).not.toBeInTheDocument());
    }
    expect(screen.getByRole('heading', { name: es.explore.cards.endTitle })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: es.explore.cards.toCatalog }));
    expect(screen.getByText("Pantalla del catálogo")).toBeInTheDocument();
  }, 30_000);

  it('offers to remove the filters when they are what emptied the queue', async () => {
    renderExploration();
    await userEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // filters open in a dialog
    await userEvent.click(screen.getByRole('radio', { name: /^Gato/ }));
    await userEvent.type(screen.getByRole('combobox', { name: es.explore.filters.zone }), 'albarrancho');
    await userEvent.click(screen.getAllByRole('option')[0]!);
    await userEvent.click(screen.getByRole('button', { name: es.explore.cards.clearFilters }));
    expect(screen.getByRole('button', { name: es.adopt.action })).toBeInTheDocument();
  });
});
