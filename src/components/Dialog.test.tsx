import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  it('closes with the close button and with Esc', async () => {
    const onClose = vi.fn();
    render(
      <Dialog title="Hola" closeLabel="Cerrar" onClose={onClose}>
        <p>Contenido</p>
      </Dialog>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Cerrar' }));
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('ignores a tap on the backdrop unless it is allowed', () => {
    const onClose = vi.fn();
    const { rerender } = render(
      <Dialog title="Hola" closeLabel="Cerrar" onClose={onClose}>
        <p>Contenido</p>
      </Dialog>,
    );
    const backdrop = screen.getByRole('dialog').parentElement!;
    fireEvent.click(backdrop);
    expect(onClose).not.toHaveBeenCalled();
    rerender(
      <Dialog title="Hola" closeLabel="Cerrar" onClose={onClose} dismissOnOutside>
        <p>Contenido</p>
      </Dialog>,
    );
    fireEvent.click(screen.getByText('Contenido'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('dialog').parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('shows a grab handle on the sheet variant', () => {
    const { container } = render(
      <Dialog title="Hola" closeLabel="Cerrar" onClose={() => {}} variant="sheet">
        <p>Contenido</p>
      </Dialog>,
    );
    expect(document.body.querySelector('[role=dialog] span[aria-hidden].bg-chalk-300')).not.toBeNull();
    expect(container).toBeEmptyDOMElement();
  });
});
