import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { es } from '../../i18n/es';
import { RestoreDemoDialog } from './RestoreDemoDialog';

const setup = () => {
  const service = { reset: vi.fn() };
  const onClose = vi.fn();
  const onRestored = vi.fn();
  render(<RestoreDemoDialog service={service} onClose={onClose} onRestored={onRestored} />);
  return { service, onClose, onRestored };
};

describe('RestoreDemoDialog (RN-019, CA-016)', () => {
  it('warns about the loss and keeps the confirm button disabled until the keyword is typed', async () => {
    setup();
    expect(screen.getByText(/todas/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: es.restore.confirm })).toHaveAttribute('aria-disabled', 'true');
  });

  it('changes nothing when cancelled', async () => {
    const { service, onClose } = setup();
    await userEvent.click(screen.getByRole('button', { name: es.restore.cancel }));
    expect(service.reset).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('restores once the keyword is typed and confirmed', async () => {
    const { service, onRestored } = setup();
    await userEvent.type(screen.getByLabelText(es.restore.typeLabel(es.restore.keyword)), 'restaurar');
    await userEvent.click(screen.getByRole('button', { name: es.restore.confirm }));
    expect(service.reset).toHaveBeenCalledTimes(1);
    expect(onRestored).toHaveBeenCalled();
  });

  it('does not restore with a wrong keyword', async () => {
    const { service } = setup();
    await userEvent.type(screen.getByLabelText(es.restore.typeLabel(es.restore.keyword)), 'borrar');
    await userEvent.click(screen.getByRole('button', { name: es.restore.confirm }));
    expect(service.reset).not.toHaveBeenCalled();
  });

  it('shows an error and stays open when the restore fails', async () => {
    const service = {
      reset: vi.fn(() => {
        throw new Error('quota');
      }),
    };
    const onClose = vi.fn();
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(<RestoreDemoDialog service={service} onClose={onClose} />);
    await userEvent.type(screen.getByLabelText(es.restore.typeLabel(es.restore.keyword)), 'RESTAURAR');
    await userEvent.click(screen.getByRole('button', { name: es.restore.confirm }));
    expect(screen.getByRole('alert')).toHaveTextContent(es.restore.failed);
    expect(onClose).not.toHaveBeenCalled();
    log.mockRestore();
  });
});
