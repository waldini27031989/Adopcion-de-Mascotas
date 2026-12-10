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
import { createAdoptionService, type AdoptionService } from '../../services/adoptionService';
import { createFavoriteService } from '../../services/favoriteService';
import { createSessionStore } from '../../session/sessionStore';
import { PetDetailPage } from './PetDetailPage';

let db: Persistence;

function renderProfile(petId: string, userId: string, service: AdoptionService = createAdoptionService(db)) {
  const session = createSessionStore(new MemoryAdapter());
  session.setUserId(userId);
  return render(
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <MemoryRouter initialEntries={[`/mascotas/${petId}`]}>
          <Routes>
            <Route path="/mascotas/:id" element={<PetDetailPage explorePath="/explorar/catalogo" service={service} favorites={createFavoriteService(db)} />} />
            <Route path="/explorar/catalogo" element={<p>Catálogo</p>} />
          </Routes>
        </MemoryRouter>
      </SessionProvider>
    </PersistenceProvider>,
  );
}

const contactOf = (petId: string) => db.pets.getById(petId)!.contact;

beforeEach(() => {
  db = createPersistence(new MemoryAdapter());
  db.reset(getSeedData());
});

describe('pet profile (RF-009)', () => {
  it('shows name, data, optional traits, owner and photos', () => {
    renderProfile('pet-rocky', 'usr-pablo');
    expect(screen.getByRole('heading', { level: 1, name: 'Rocky' })).toBeInTheDocument();
    expect(screen.getByText(/Perro · Adulto · Macho/)).toBeInTheDocument();
    expect(screen.getByText(es.petDetail.ownerLine('Luis Vargas'))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: es.gallery.enlarge })).toBeInTheDocument();
  });

  it('says so when the pet does not exist', () => {
    renderProfile('pet-nope', 'usr-pablo');
    expect(screen.getByRole('heading', { name: es.petDetail.notFoundTitle })).toBeInTheDocument();
  });

  it('shows «Ya no disponible» for an unavailable pet', () => {
    renderProfile('pet-nina', 'usr-pablo');
    expect(screen.getByText(es.petDetail.unavailable)).toBeInTheDocument();
  });

  it('turns a pet unavailable live while it is open', () => {
    renderProfile('pet-rocky', 'usr-pablo');
    expect(screen.queryByText(es.petDetail.unavailable)).not.toBeInTheDocument();
    const rocky = db.pets.getById('pet-rocky')!;
    act(() => {
      db.pets.update('pet-rocky', { available: false }, rocky.version, 'usr-luis');
    });
    expect(screen.getByText(es.petDetail.unavailable)).toBeInTheDocument();
  });
});

describe('contact protection (RN-006, RNF-001)', () => {
  const contactTexts = (petId: string) => {
    // The name is left out: the owner's name is public («Publicada por…»); phone and email are the contact.
    const { phone, email } = contactOf(petId);
    return [phone, email].filter((text): text is string => !!text);
  };
  const ownerNameOf = (petId: string) => db.users.getById(db.pets.getById(petId)!.ownerId)!.name;

  it('hides the contact when there is no request', () => {
    renderProfile('pet-luna', 'usr-pablo');
    expect(screen.getByText(es.contact.locked(ownerNameOf('pet-luna')))).toBeInTheDocument();
    for (const text of contactTexts('pet-luna')) expect(document.body.textContent).not.toContain(text);
  });

  it('hides the contact for a pending request and shows its state', () => {
    renderProfile('pet-rocky', 'usr-marta');
    expect(screen.getByText(es.petDetail.request.pending)).toBeInTheDocument();
    for (const text of contactTexts('pet-rocky')) expect(document.body.textContent).not.toContain(text);
  });

  it('hides the contact for a rejected request', () => {
    renderProfile('pet-bruno', 'usr-marta');
    expect(screen.getByText(es.petDetail.request.rejected)).toBeInTheDocument();
    for (const text of contactTexts('pet-bruno')) expect(document.body.textContent).not.toContain(text);
  });

  it('shows the contact, with copy buttons, for an accepted request', () => {
    renderProfile('pet-nina', 'usr-marta');
    expect(screen.getByText(es.petDetail.request.accepted)).toBeInTheDocument();
    const { phone, email } = contactOf('pet-nina');
    for (const text of [phone, email].filter((t): t is string => !!t)) expect(document.body.textContent).toContain(text);
    expect(screen.getAllByRole('button', { name: /^Copiar/ }).length).toBeGreaterThan(0);
  });

  it('shows the owner their own contact, without copy buttons', () => {
    renderProfile('pet-luna', 'usr-ana');
    expect(screen.getByText(es.petDetail.yourPet)).toBeInTheDocument();
    expect(screen.getByText(es.contact.own)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Copiar/ })).not.toBeInTheDocument();
  });

  it('does not unlock the contact for someone else\'s accepted request', () => {
    renderProfile('pet-nina', 'usr-pablo');
    for (const text of contactTexts('pet-nina')) expect(document.body.textContent).not.toContain(text);
  });
});

describe('«Quiero adoptar» (RF-014)', () => {
  const ask = () => screen.getByRole('button', { name: es.adopt.action });

  it('sends a pending request with a message and keeps the contact hidden (CA-005 base)', async () => {
    renderProfile('pet-luna', 'usr-pablo');
    await userEvent.click(ask());
    await userEvent.type(screen.getByLabelText(es.adopt.messageLabel), 'Tengo patio');
    await userEvent.click(screen.getByRole('button', { name: es.adopt.confirm }));

    expect(screen.getByText(es.adopt.sent('Ana Flores'))).toBeInTheDocument();
    expect(screen.getByText(es.petDetail.request.pending)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: es.adopt.action })).not.toBeInTheDocument();
    expect(db.requests.get().find((r) => r.petId === 'pet-luna' && r.requesterId === 'usr-pablo')?.message).toBe('Tengo patio');
    expect(document.body.textContent).not.toContain(contactOf('pet-luna').phone);
  });

  it('can be cancelled without creating anything', async () => {
    renderProfile('pet-luna', 'usr-pablo');
    const before = db.requests.get().length;
    await userEvent.click(ask());
    await userEvent.click(screen.getByRole('button', { name: es.adopt.cancel }));
    expect(db.requests.get()).toHaveLength(before);
  });

  it('blocks a message over 300 characters', async () => {
    renderProfile('pet-luna', 'usr-pablo');
    await userEvent.click(ask());
    await userEvent.click(screen.getByLabelText(es.adopt.messageLabel));
    await userEvent.paste('x'.repeat(301));
    expect(screen.getByRole('button', { name: es.adopt.confirm })).toHaveAttribute('aria-disabled', 'true');
  });

  it('does not offer it on the user\'s own pet (RN-004, CA-007)', () => {
    renderProfile('pet-luna', 'usr-ana');
    expect(screen.queryByRole('button', { name: es.adopt.action })).not.toBeInTheDocument();
  });

  it.each([
    ['pet-rocky', 'usr-marta'], // pending
    ['pet-bruno', 'usr-marta'], // rejected: cannot ask again (RN-007)
    ['pet-nina', 'usr-pablo'], // unavailable (RN-005)
  ])('does not offer it on %s for %s', (petId, userId) => {
    renderProfile(petId, userId);
    expect(screen.queryByRole('button', { name: es.adopt.action })).not.toBeInTheDocument();
  });

  it('refuses when the pet became unavailable before confirming and updates the view (CA-005)', async () => {
    const real = createAdoptionService(db);
    // The other tab flips availability right before the request reaches the service.
    const racing: AdoptionService = {
      ...real,
      request: (...args) => {
        const luna = db.pets.getById('pet-luna')!;
        db.pets.update('pet-luna', { available: false }, luna.version, 'usr-ana');
        return real.request(...args);
      },
    };
    renderProfile('pet-luna', 'usr-pablo', racing);
    await userEvent.click(ask());
    await userEvent.click(screen.getByRole('button', { name: es.adopt.confirm }));

    expect(screen.getByRole('alert')).toHaveTextContent(es.adopt.refusal.unavailable);
    // The page banner reflects the new state without reloading; the refusal alert says the same.
    expect(screen.getAllByText(es.petDetail.unavailable)).toHaveLength(2);
    expect(db.requests.get().some((r) => r.petId === 'pet-luna' && r.requesterId === 'usr-pablo')).toBe(false);
  });

  it('says a request already exists when another tab created it first (RN-007)', async () => {
    const real = createAdoptionService(db);
    const racing: AdoptionService = {
      ...real,
      request: (...args) => {
        real.request(...args);
        return real.request(...args);
      },
    };
    renderProfile('pet-luna', 'usr-pablo', racing);
    await userEvent.click(ask());
    await userEvent.click(screen.getByRole('button', { name: es.adopt.confirm }));
    expect(screen.getByRole('alert')).toHaveTextContent(es.adopt.refusal.already_requested);
  });
});

describe('favorite from the profile (RF-013, RN-016)', () => {
  it('marks and unmarks the pet', async () => {
    renderProfile('pet-rocky', 'usr-pablo');
    await userEvent.click(screen.getByRole('button', { name: es.ui.likeName('Rocky') }));
    expect(db.favorites.get().some((f) => f.userId === 'usr-pablo' && f.petId === 'pet-rocky')).toBe(true);
    await userEvent.click(screen.getByRole('button', { name: es.ui.unlikeName('Rocky') }));
    expect(db.favorites.get().some((f) => f.userId === 'usr-pablo' && f.petId === 'pet-rocky')).toBe(false);
  });

  it('does not offer «Me gusta» to the owner, nor show who marked the pet', () => {
    renderProfile('pet-luna', 'usr-ana');
    expect(screen.queryByRole('button', { name: /Me gusta|Quitar me gusta/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Marta Rojas')).not.toBeInTheDocument();
  });
});
