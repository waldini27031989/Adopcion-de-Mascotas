import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPersistence, type Persistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { requesterNoticeIds } from '../../domain/notices';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import { SessionProvider } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { createAdoptionService } from '../../services/adoptionService';
import { createNoticeService } from '../../services/noticeService';
import { createSessionStore } from '../../session/sessionStore';
import { MyRequestsPage } from './MyRequestsPage';

let db: Persistence;

function renderPage(userId: string) {
  const session = createSessionStore(new MemoryAdapter());
  session.setUserId(userId);
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={['/mis-solicitudes']}>
          <Routes>
            <Route
              path="/mis-solicitudes"
              element={<MyRequestsPage explorePath="/explorar/catalogo" petPath={(id) => `/mascotas/${id}`} notices={createNoticeService(db)} />}
            />
            <Route path="/explorar/catalogo" element={<p>Catálogo</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

const phoneOf = (petId: string) => db.pets.getById(petId)!.contact.phone!;
const itemOf = (petName: string) => screen.getByText(petName).closest('li')!;

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
});

describe('my requests (RF-019, RN-006)', () => {
  it('lists each request with pet, date and state, and the contact only when accepted', () => {
    renderPage('usr-marta');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(within(itemOf('Nina')).getByText(es.requestStatus.accepted)).toBeInTheDocument();
    expect(within(itemOf('Rocky')).getByText(es.requestStatus.pending)).toBeInTheDocument();
    expect(within(itemOf('Bruno')).getByText(es.requestStatus.rejected)).toBeInTheDocument();
    expect(within(itemOf('Nina')).getByText(new RegExp(phoneOf('pet-nina').replace('+', '\\+')))).toBeInTheDocument();
    expect(within(itemOf('Rocky')).queryByText(es.contact.title)).not.toBeInTheDocument();
    expect(within(itemOf('Rocky')).getByText(es.myRequests.waiting)).toBeInTheDocument();
    // Pending and rejected never show a phone, nor does anyone else's list (CA-008).
    expect(document.body.textContent).not.toContain(phoneOf('pet-rocky'));
  });

  it('shows the system close reason on rejected requests', () => {
    const luna = createAdoptionService(db);
    const request = luna.request('usr-pablo', 'pet-max');
    if (!request.ok) throw new Error('expected success');
    const maxVersion = db.pets.getById('pet-max')!.version;
    db.pets.update('pet-max', { available: false }, maxVersion, 'usr-ana');
    // Closed by the system, as setAvailability would (RN-010).
    const current = db.requests.getById(request.request.id)!;
    db.requests.update(current.id, { status: 'rejected', closeReason: 'pet_unavailable', resolvedAt: new Date().toISOString() }, current.version, 'system');
    renderPage('usr-pablo');
    expect(screen.getByText(es.closeReason.pet_unavailable)).toBeInTheDocument();
  });

  it('shows an empty state with a way to explore', async () => {
    renderPage('usr-pablo');
    expect(screen.getByRole('heading', { name: es.myRequests.emptyTitle })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: es.myRequests.emptyAction }));
    expect(screen.getByText('Catálogo')).toBeInTheDocument();
  });

  it('filters by state', async () => {
    renderPage('usr-marta');
    await userEvent.click(screen.getByRole('button', { name: es.myRequests.pending }));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    await userEvent.click(screen.getByRole('button', { name: es.myRequests.accepted }));
    expect(within(screen.getAllByRole('listitem')[0]!).getByText('Nina')).toBeInTheDocument();
  });

  it('updates live when the owner accepts in another tab: state, contact and «nuevo» (RF-019)', () => {
    const adoption = createAdoptionService(db);
    const sent = adoption.request('usr-pablo', 'pet-luna');
    if (!sent.ok) throw new Error('expected success');
    renderPage('usr-pablo');
    expect(within(itemOf('Luna')).getByText(es.myRequests.waiting)).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(phoneOf('pet-luna'));

    act(() => {
      adoption.accept('usr-ana', sent.request.id);
    });

    expect(within(itemOf('Luna')).getByText(es.requestStatus.accepted)).toBeInTheDocument();
    expect(within(itemOf('Luna')).getByText(new RegExp(phoneOf('pet-luna').replace('+', '\\+')))).toBeInTheDocument();
    expect(within(itemOf('Luna')).getByText(es.myRequests.isNew)).toBeInTheDocument();
  });

  it('marks resolutions as seen on opening but keeps «nuevo» during the visit (D-30)', () => {
    const adoption = createAdoptionService(db);
    const sent = adoption.request('usr-pablo', 'pet-luna');
    if (!sent.ok) throw new Error('expected success');
    adoption.reject('usr-ana', sent.request.id);
    expect(requesterNoticeIds(db.requests.get(), 'usr-pablo')).toHaveLength(1);

    renderPage('usr-pablo');
    expect(requesterNoticeIds(db.requests.get(), 'usr-pablo')).toHaveLength(0);
    expect(within(itemOf('Luna')).getByText(es.myRequests.isNew)).toBeInTheDocument();
  });
});
