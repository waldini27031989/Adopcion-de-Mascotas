import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { ownerNotices } from '../../domain/notices';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { createAdoptionService, type AdoptionService } from '../../services/adoptionService';
import { createNoticeService } from '../../services/noticeService';
import { createSessionStore } from '../../session/sessionStore';
import { ReceivedRequestsPage } from './ReceivedRequestsPage';

let db: Persistence;
let adoption: AdoptionService;

function renderPage(userId = 'usr-ana', petId = 'pet-luna', service: AdoptionService = adoption) {
  const session = createSessionStore(new MemoryAdapter());
  session.setUserId(userId);
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={[`/mis-mascotas/${petId}/solicitudes`]}>
          <Routes>
            <Route
              path="/mis-mascotas/:id/solicitudes"
              element={<ReceivedRequestsPage myPetsPath="/mis-mascotas" adoption={service} notices={createNoticeService(db)} />}
            />
            <Route path="/mis-mascotas" element={<p>Mis mascotas</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

const unseen = () => ownerNotices(db.pets.get(), db.requests.get(), 'usr-ana').total;
const statusOf = (user: string) => db.requests.get().find((r) => r.petId === 'pet-luna' && r.requesterId === user)!.status;

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
  adoption = createAdoptionService(db);
  adoption.request('usr-luis', 'pet-luna', 'Tengo jardín');
  adoption.request('usr-marta', 'pet-luna');
  adoption.request('usr-pablo', 'pet-luna', 'Me encantan los perros');
});

describe('received requests (RF-016)', () => {
  it('lists the three with name, contact, message and date', () => {
    renderPage();
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(screen.getByRole('tab', { name: es.received.pendingTab(3) })).toBeInTheDocument();
    for (const name of ['Luis Vargas', 'Marta Rojas', 'Pablo Soliz']) expect(screen.getByRole('heading', { name })).toBeInTheDocument();
    expect(screen.getByText('Tengo jardín')).toBeInTheDocument();
    expect(document.body.textContent).toContain(db.users.getById('usr-luis')!.phone!);
    expect(screen.getAllByText(/^Pidió el /)).toHaveLength(3);
  });

  it('lists the newest first', () => {
    renderPage();
    const names = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(names).toEqual(['Pablo Soliz', 'Marta Rojas', 'Luis Vargas']);
  });

  it('shows nothing of other owners\' pets (RN-012)', () => {
    renderPage('usr-luis');
    expect(screen.getByRole('heading', { name: es.received.notFoundTitle })).toBeInTheDocument();
  });

  it('says so when there are no requests', () => {
    renderPage('usr-ana', 'pet-max');
    expect(screen.getByText(es.received.emptyAll)).toBeInTheDocument();
  });
});

describe('seen indicator (RF-015)', () => {
  it('counts the requests as seen when the page opens', () => {
    expect(unseen()).toBe(3);
    renderPage();
    expect(unseen()).toBe(0);
  });

  it('also marks as seen a request that arrives while the page is open', () => {
    renderPage();
    act(() => {
      adoption.request('usr-ana', 'pet-max'); // someone else's pet: not counted for luna
    });
    const newcomer = db.users.create({ name: 'Nuevo', phone: '+591 79999999', email: null, isSample: false }, 'system');
    act(() => {
      adoption.request(newcomer.id, 'pet-luna');
    });
    expect(unseen()).toBe(0);
    expect(screen.getByRole('heading', { name: 'Nuevo' })).toBeInTheDocument();
  });
});

describe('resolving (RF-017, RF-018)', () => {
  it('accepts one after confirming, closing the others (CA-002)', async () => {
    renderPage();
    const marta = screen.getByRole('heading', { name: 'Marta Rojas' }).closest('li')!;
    await userEvent.click(within(marta).getByRole('button', { name: es.received.accept }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText(es.received.acceptBody('Luna', 'Marta Rojas', 2))).toBeInTheDocument();
    await userEvent.click(within(dialog).getByRole('button', { name: es.received.accept }));

    expect(statusOf('usr-marta')).toBe('accepted');
    expect(statusOf('usr-luis')).toBe('rejected');
    expect(statusOf('usr-pablo')).toBe('rejected');
    expect(db.pets.getById('pet-luna')?.available).toBe(false);
    expect(screen.getByText(es.received.accepted('Marta Rojas', 'Luna'))).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: es.received.resolvedTab(3) }));
    expect(screen.getAllByText(es.closeReason.pet_adopted)).toHaveLength(2);
  });

  it('rejects one after confirming and the pet stays available (CA-003)', async () => {
    renderPage();
    const pablo = screen.getByRole('heading', { name: 'Pablo Soliz' }).closest('li')!;
    await userEvent.click(within(pablo).getByRole('button', { name: es.received.reject }));
    expect(screen.getByText(es.received.rejectBody('Pablo Soliz', 'Luna'))).toBeInTheDocument();
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: es.received.reject }));

    expect(statusOf('usr-pablo')).toBe('rejected');
    expect(statusOf('usr-luis')).toBe('pending');
    expect(db.pets.getById('pet-luna')?.available).toBe(true);
  });

  it('changes nothing when the confirmation is cancelled', async () => {
    renderPage();
    await userEvent.click(within(screen.getByRole('heading', { name: 'Luis Vargas' }).closest('li')!).getByRole('button', { name: es.received.accept }));
    await userEvent.click(screen.getByRole('button', { name: es.received.cancel }));
    expect(statusOf('usr-luis')).toBe('pending');
  });

  it('refuses a request another session already resolved and shows the current state (CA-006, RN-022)', async () => {
    const luis = db.requests.get().find((r) => r.requesterId === 'usr-luis' && r.petId === 'pet-luna')!;
    renderPage();
    await userEvent.click(within(screen.getByRole('heading', { name: 'Luis Vargas' }).closest('li')!).getByRole('button', { name: es.received.reject }));
    // The other tab accepts it before this one confirms.
    act(() => {
      adoption.accept('usr-ana', luis.id);
    });
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: es.received.reject }));

    expect(screen.getByText(es.received.refusal.already_resolved)).toBeInTheDocument();
    expect(statusOf('usr-luis')).toBe('accepted');
  });
});
