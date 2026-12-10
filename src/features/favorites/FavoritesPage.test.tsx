import { act, render, screen } from '@testing-library/react';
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
import { FavoritesPage } from './FavoritesPage';

let db: Persistence;
let session: SessionStore;

function renderPage(userId = 'usr-marta') {
  session.setUserId(userId);
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={['/favoritos']}>
          <Routes>
            <Route
              path="/favoritos"
              element={<FavoritesPage explorePath="/explorar" petPath={(id) => `/mascotas/${id}`} service={createFavoriteService(db)} />}
            />
            <Route path="/explorar" element={<p>Explorar</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  session = createSessionStore(new MemoryAdapter());
});

describe('favorites page (RF-013, RN-016, CA-011)', () => {
  it('lists the user\'s favorites, including an unavailable one marked as such', () => {
    renderPage();
    expect(screen.getAllByRole('article')).toHaveLength(3);
    expect(screen.getByText('Nina')).toBeInTheDocument();
    expect(screen.getAllByText(es.petStatus.unavailable)).toHaveLength(1);
  });

  it('keeps a favorite that becomes unavailable, with the mark and no adopt action', () => {
    renderPage();
    const luna = db.pets.getById('pet-luna')!;
    act(() => {
      db.pets.update('pet-luna', { available: false }, luna.version, 'usr-ana');
    });
    expect(screen.getByText('Luna')).toBeInTheDocument();
    expect(screen.getAllByText(es.petStatus.unavailable)).toHaveLength(2);
    expect(screen.queryByRole('button', { name: es.adopt.action })).not.toBeInTheDocument();
  });

  it('does not show favorites of other users (RN-016)', () => {
    renderPage('usr-pablo');
    expect(screen.getByRole('heading', { name: es.favorites.emptyTitle })).toBeInTheDocument();
  });

  it('removes a favorite with an undo option', async () => {
    renderPage();
    await userEvent.click(screen.getAllByRole('button', { name: /^Quitar me gusta/ })[0]!);
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(screen.getByText(es.favorites.removed)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: es.favorites.undo }));
    expect(screen.getAllByRole('article')).toHaveLength(3);
  });

  it('shows the empty state with an action to explore', async () => {
    renderPage('usr-pablo');
    await userEvent.click(screen.getByRole('button', { name: es.favorites.emptyAction }));
    expect(screen.getByText('Explorar')).toBeInTheDocument();
  });
});
