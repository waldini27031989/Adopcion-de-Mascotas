import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Compass, Heart, Plus } from 'lucide-react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppShell, type NavItem } from './AppShell';

const links: NavItem[] = [
  { to: '/explorar', label: 'Explorar', icon: Compass },
  { to: '/favoritos', label: 'Favoritos', icon: Heart, placement: 'menu' },
  { to: '/publicar', label: 'Publicar mascota', shortLabel: 'Publicar', icon: Plus, placement: 'primary' },
];

function mockViewport(narrow: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('max-width') ? narrow : !narrow,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function renderShell() {
  return render(
    <MemoryRouter initialEntries={['/explorar']}>
      <AppShell userName="Ana" navLinks={links} onSignOut={() => {}}>
        <p>Contenido</p>
      </AppShell>
    </MemoryRouter>,
  );
}

afterEach(() => vi.unstubAllGlobals());

describe('AppShell navigation', () => {
  it('shows every link and the sign-out button in the top bar on wide screens', () => {
    mockViewport(false);
    renderShell();
    const nav = screen.getByRole('navigation', { name: 'Navegación principal' });
    expect(within(nav).getAllByRole('link')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Yo' })).toBeNull();
  });

  it('on phones uses a bottom bar with short labels and moves the rest into «Yo»', async () => {
    mockViewport(true);
    renderShell();
    const nav = screen.getByRole('navigation', { name: 'Navegación principal' });
    expect(within(nav).getAllByRole('link').map((link) => link.textContent)).toEqual(['Explorar', 'Publicar']);
    expect(within(nav).getByRole('link', { name: 'Explorar' })).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('button', { name: 'Cerrar sesión' })).toBeNull();

    await userEvent.click(within(nav).getByRole('button', { name: 'Yo' }));
    const sheet = screen.getByRole('dialog', { name: 'Yo' });
    expect(within(sheet).getByRole('link', { name: 'Favoritos' })).toBeInTheDocument();
    expect(within(sheet).getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument();
  });
});
