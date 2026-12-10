import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { MapUnavailable } from '../../components/MapUnavailable';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { createSessionStore, type SessionStore } from '../../session/sessionStore';
import { BrowseLayout } from './BrowseLayout';
import { MapViewLazy } from './MapViewLazy';

let db: Persistence;
let session: SessionStore;

const VIEWS = [
  { id: 'catalog', to: '/explorar/catalogo', enabled: true },
  { id: 'cards', to: '/explorar/exploracion', enabled: true },
  { id: 'map', to: '/explorar/mapa', enabled: true },
] as const;

function renderMap(userId = 'usr-marta') {
  session.setUserId(userId);
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={['/explorar/mapa']}>
          <Routes>
            <Route
              path="/explorar"
              element={<BrowseLayout views={VIEWS} petPath={(id) => `/mascotas/${id}`} catalogPath="/explorar/catalogo" requestsPath="/mis-solicitudes" />}
            >
              <Route path="catalogo" element={<p>Pantalla del catálogo</p>} />
              <Route path="mapa" element={<MapViewLazy />} />
            </Route>
            <Route path="/mascotas/:id" element={<p>Perfil</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

const zoneList = () => within(screen.getByRole('list', { name: es.explore.map.zones }));

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  session = createSessionStore(new MemoryAdapter());
});

describe('map view (RF-011, RN-005, RN-014, CA-012)', () => {
  it('loads on demand and always says the location is approximate', async () => {
    renderMap();
    expect(await screen.findByText(es.explore.map.approximate)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: es.explore.map.label })).toBeInTheDocument();
  });

  it('groups pets by zone: two pets of one zone make one marker with the number 2', async () => {
    renderMap();
    // Queru Queru has two available pets in the seed (Ana and Luis).
    expect(await zoneList().findByRole('button', { name: es.explore.map.zoneCount('Queru Queru', 2) })).toBeInTheDocument();
    expect(zoneList().getAllByRole('button')).toHaveLength(9);
  });

  it('places one marker per zone, titled with its zone and count', async () => {
    renderMap();
    await screen.findByText(es.explore.map.approximate);
    expect(document.querySelector(`[title="${es.explore.map.markerTitle('Queru Queru', 2)}"]`)).not.toBeNull();
    expect(document.querySelectorAll('.leaflet-marker-icon')).toHaveLength(9);
  });

  it('lets the user tell apart and choose each pet of a shared zone, then open the profile', async () => {
    renderMap();
    await userEvent.click(await zoneList().findByRole('button', { name: es.explore.map.zoneCount('Queru Queru', 2) }));
    const panel = screen.getByRole('region', { name: es.explore.map.selected('Queru Queru') });
    expect(within(panel).getAllByRole('article')).toHaveLength(2);
    await userEvent.click(within(panel).getAllByRole('button', { name: /Perro|Gato/ })[0]!);
    expect(screen.getByText('Perfil')).toBeInTheDocument();
  });

  it('shows no address and no contact (RN-014, RN-006)', async () => {
    renderMap();
    await userEvent.click(await zoneList().findAllByRole('button').then((buttons) => buttons[0]!));
    for (const pet of db.pets.get()) {
      if (pet.contact.phone) expect(document.body.textContent).not.toContain(pet.contact.phone);
    }
    expect(screen.queryByText(/ruta|distancia|cerca de mí/i)).not.toBeInTheDocument();
  });

  it('applies the filters of the tab (RF-012)', async () => {
    renderMap();
    await zoneList().findAllByRole('button');
    await userEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // filters open in a dialog
    await userEvent.click(screen.getByRole('radio', { name: /^Gato/ }));
    expect(zoneList().getAllByRole('button').length).toBeLessThan(9);
  });

  it('removes a pet\'s marker when another tab makes it unavailable, without reloading (RF-011)', async () => {
    renderMap();
    await zoneList().findAllByRole('button');
    const sarco = db.pets.get().find((p) => p.zoneId === 'cochabamba--sarco')!;
    act(() => {
      db.pets.update(sarco.id, { available: false }, sarco.version, sarco.ownerId);
    });
    expect(zoneList().queryByRole('button', { name: es.explore.map.zoneCount('Sarco', 1) })).not.toBeInTheDocument();
    expect(zoneList().getAllByRole('button')).toHaveLength(8);
  });

  it('drops the selection when its zone loses its last pet', async () => {
    renderMap();
    await userEvent.click(await zoneList().findByRole('button', { name: es.explore.map.zoneCount('Sarco', 1) }));
    expect(screen.getByRole('region', { name: es.explore.map.selected('Sarco') })).toBeInTheDocument();
    const sarco = db.pets.get().find((p) => p.zoneId === 'cochabamba--sarco')!;
    act(() => {
      db.pets.update(sarco.id, { available: false }, sarco.version, sarco.ownerId);
    });
    expect(screen.queryByRole('region', { name: es.explore.map.selected('Sarco') })).not.toBeInTheDocument();
  });

  it('says so when no pet matches, with a way to clear the filters', async () => {
    renderMap();
    await zoneList().findAllByRole('button');
    await userEvent.click(screen.getByRole('button', { name: /^Filtros/ })); // filters open in a dialog
    await userEvent.click(screen.getByRole('radio', { name: /^Gato/ }));
    await userEvent.type(screen.getByRole('combobox', { name: es.explore.filters.zone }), 'albarrancho');
    await userEvent.click(screen.getAllByRole('option')[0]!);
    expect(screen.getByRole('heading', { name: es.explore.noResultsTitle })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: es.explore.filters.clearAll }));
    expect(await zoneList().findAllByRole('button')).not.toHaveLength(0);
  });
});

describe('map unavailable (RNF-011, CA-020)', () => {
  it('explains the problem and offers a way out', async () => {
    const onClick = { called: false };
    render(<MapUnavailable action={<button onClick={() => (onClick.called = true)}>{es.explore.map.toCatalog}</button>} />);
    expect(screen.getByRole('alert')).toHaveTextContent(es.explore.map.unavailableTitle);
    expect(screen.getByText(es.explore.map.unavailableText)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: es.explore.map.toCatalog }));
    expect(onClick.called).toBe(true);
  });
});
