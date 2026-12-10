import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { createAuthService, type AuthService } from '../../services/authService';
import { createSessionStore, type SessionStore } from '../../session/sessionStore';
import { HomePage } from './HomePage';

let db: Persistence;
let session: SessionStore;
let auth: AuthService;

function renderHome() {
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route path="/" element={<HomePage loginPath="/acceso" explorePath="/explorar" />} />
            <Route path="/acceso" element={<h1>Acceso</h1>} />
            <Route path="/explorar" element={<h1>Explorar</h1>} />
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
  auth = createAuthService(db, session);
});

describe('HomePage (VD-24)', () => {
  it('shows the rotating hero, the exact affinity legend, and no user list', () => {
    renderHome();

    expect(screen.getByRole('heading', { name: es.home.headline })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: es.home.cta })).toBeInTheDocument();
    expect(screen.getByText(es.home.manifestoBody)).toBeInTheDocument();

    // Users must never appear on the home page; they live on /acceso.
    expect(screen.queryByText(/Ana Flores/)).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: es.auth.heading })).not.toBeInTheDocument();
  });

  it('navigates to /acceso when clicking "Buscar mi mascota ideal" without a session', async () => {
    renderHome();
    await userEvent.click(screen.getByRole('button', { name: es.home.cta }));
    expect(screen.getByRole('heading', { name: 'Acceso' })).toBeInTheDocument();
  });

  it('navigates straight to /explorar when a session is already active', async () => {
    auth.signIn('usr-ana');
    renderHome();
    await userEvent.click(screen.getByRole('button', { name: es.home.cta }));
    expect(screen.getByRole('heading', { name: 'Explorar' })).toBeInTheDocument();
  });
});
