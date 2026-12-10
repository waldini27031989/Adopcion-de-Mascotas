import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { createPersistence, type Persistence } from './data/persistence';
import { getSeedData } from './data/seed';
import { MemoryAdapter } from './data/storage/MemoryAdapter';
import { es } from './i18n/es';
import { createAuthService, type AuthService } from './services/authService';
import { createSessionStore, type SessionStore } from './session/sessionStore';

let storage: MemoryAdapter;
let db: Persistence;
let session: SessionStore;
let auth: AuthService;

function renderApp(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App db={db} session={session} auth={auth} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  storage = new MemoryAdapter();
  db = createPersistence(storage);
  db.reset(getSeedData());
  session = createSessionStore(new MemoryAdapter());
  auth = createAuthService(db, session);
});

describe('landing home page (VD-24)', () => {
  it('shows the home page at / without users and enters access via the CTA', async () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: es.home.headline })).toBeInTheDocument();
    expect(screen.getByText(es.home.manifestoBody)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ana Flores/ })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: es.home.cta }));
    expect(screen.getByRole('heading', { name: es.auth.heading })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ana Flores/ })).toBeInTheDocument();
  });
});

describe('access guard (RN-002)', () => {
  it('sends a tab without a session to the access screen', () => {
    renderApp('/explorar');
    expect(screen.getByRole('heading', { name: es.auth.heading })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: es.explore.title })).not.toBeInTheDocument();
  });

  it('lists the users with their pet counts and shows no pet photos (VD-25)', () => {
    const { container } = renderApp('/acceso');
    expect(within(screen.getByRole('banner')).getByText(es.app.brand)).toBeInTheDocument();
    expect(container.querySelectorAll('img')).toHaveLength(0);
    const ana = screen.getByRole('button', { name: /Ana Flores/ });
    expect(within(ana).getByText('4 mascotas')).toBeInTheDocument();
    expect(within(screen.getByRole('button', { name: /Pablo Soliz/ })).getByText(es.auth.noPets)).toBeInTheDocument();
  });
});

describe('sign in and out (RF-001, RF-003)', () => {
  it('enters as the chosen user and shows who is connected', async () => {
    renderApp('/acceso');
    await userEvent.click(screen.getByRole('button', { name: /Ana Flores/ }));
    expect(screen.getByRole('heading', { name: es.explore.title })).toBeInTheDocument();
    expect(screen.getByText('Ana Flores')).toBeInTheDocument();
    expect(session.getUserId()).toBe('usr-ana');
  });

  it('keeps the session across a reload (new render on the same session)', () => {
    auth.signIn('usr-luis');
    renderApp('/explorar');
    expect(screen.getByText('Luis Vargas')).toBeInTheDocument();
  });

  it('signs out and returns to access without touching another tab', async () => {
    auth.signIn('usr-ana');
    const otherTab = createSessionStore(new MemoryAdapter());
    createAuthService(db, otherTab).signIn('usr-luis');
    renderApp('/explorar');
    await userEvent.click(screen.getByRole('button', { name: es.nav.signOut }));
    expect(screen.getByRole('heading', { name: es.auth.heading })).toBeInTheDocument();
    expect(session.getUserId()).toBeNull();
    expect(otherTab.getUserId()).toBe('usr-luis');
  });

  it('skips the access screen when there is already a session', () => {
    auth.signIn('usr-ana');
    renderApp('/acceso');
    expect(screen.getByRole('heading', { name: es.explore.title })).toBeInTheDocument();
  });
});

describe('registration (RF-002, D-27)', () => {
  async function openForm() {
    renderApp('/acceso');
    await userEvent.click(screen.getByRole('button', { name: es.auth.register }));
    return screen.getByRole('region', { name: es.auth.registerTitle });
  }

  it('hides the user list while registering and restores it with Escape', async () => {
    await openForm();
    expect(screen.queryByRole('heading', { name: es.auth.heading })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ana Flores/ })).not.toBeInTheDocument();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: es.auth.registerTitle })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: es.auth.heading })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ana Flores/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: es.auth.register })).toHaveFocus();
  });

  it('shows an inline error and creates nothing when the name is empty', async () => {
    const form = await openForm();
    await userEvent.type(within(form).getByLabelText(es.auth.fields.phone), '71111111');
    await userEvent.click(within(form).getByRole('button', { name: es.auth.submit }));
    expect(within(form).getByText(es.auth.errors.name.required)).toBeInTheDocument();
    expect(within(form).getByLabelText(new RegExp(es.auth.fields.name))).toHaveFocus();
    expect(db.users.get()).toHaveLength(4);
  });

  it('asks for a phone or an email', async () => {
    const form = await openForm();
    await userEvent.type(within(form).getByLabelText(new RegExp(es.auth.fields.name)), 'Rosa');
    await userEvent.click(within(form).getByRole('button', { name: es.auth.submit }));
    expect(within(form).getByText(es.auth.errors.contact.contact_required)).toBeInTheDocument();
  });

  it('creates the user, enters with it, and other tabs list it live', async () => {
    const form = await openForm();
    await userEvent.type(within(form).getByLabelText(new RegExp(es.auth.fields.name)), 'Rosa Quispe');
    await userEvent.type(within(form).getByLabelText(es.auth.fields.email), 'rosa@mail.com');
    await userEvent.click(within(form).getByRole('button', { name: es.auth.submit }));
    expect(screen.getByRole('heading', { name: es.explore.title })).toBeInTheDocument();
    expect(screen.getByText('Rosa Quispe')).toBeInTheDocument();
    expect(db.users.get().some((u) => u.name === 'Rosa Quispe' && !u.isSample)).toBe(true);
  });

  it('explains a repeated contact and offers to enter as the existing user (CA-018)', async () => {
    const form = await openForm();
    await userEvent.type(within(form).getByLabelText(new RegExp(es.auth.fields.name)), 'Otra Ana');
    await userEvent.type(within(form).getByLabelText(es.auth.fields.phone), '+591 70000001');
    await userEvent.click(within(form).getByRole('button', { name: es.auth.submit }));
    expect(within(form).getByText(es.auth.errors.contact.contact_taken)).toBeInTheDocument();
    expect(db.users.get()).toHaveLength(4);
    await userEvent.click(within(form).getByRole('button', { name: es.auth.enterAs('Ana Flores') }));
    expect(screen.getByText('Ana Flores')).toBeInTheDocument();
  });

  it('closes with Escape and keeps what exists', async () => {
    await openForm();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });
});

describe('user removed while the tab was open (D-32)', () => {
  it('returns to access with a notice', () => {
    expect(auth.register({ name: 'Rosa', phone: '71111111' }).ok).toBe(true);
    renderApp('/explorar');
    expect(screen.getByText('Rosa')).toBeInTheDocument();
    act(() => db.reset(getSeedData())); // restore demo data: Rosa no longer exists
    expect(screen.getByRole('heading', { name: es.auth.heading })).toBeInTheDocument();
    expect(screen.getByText(es.auth.sessionMissing)).toBeInTheDocument();
  });
});

describe('damaged stored data', () => {
  it('shows the recovery message instead of a blank page', () => {
    storage.setItem('adopt.db', '{nope');
    renderApp('/acceso');
    expect(screen.getByRole('heading', { name: es.startup.corruptTitle })).toBeInTheDocument();
  });
});
