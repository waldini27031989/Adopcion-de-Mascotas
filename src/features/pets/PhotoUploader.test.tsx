import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { createPersistence } from '../../data/persistence';
import { getSeedData } from '../../data/seed';
import { MemoryAdapter } from '../../data/storage/MemoryAdapter';
import { PersistenceProvider } from '../../hooks/persistenceContext';
import type { PrepareResult } from '../../services';
import { PhotoUploader, type DraftPhoto } from './PhotoUploader';

const png = (name: string) => new File([new Uint8Array(10)], name, { type: 'image/png' });

function setup(prepare: (file: File) => Promise<PrepareResult>, initial: DraftPhoto[] = [], capacity?: number) {
  const storage = new MemoryAdapter();
  const db = createPersistence(storage);
  db.reset(getSeedData());
  if (capacity !== undefined) storage.setCapacity(capacity);

  function Harness() {
    const [photos, setPhotos] = useState<DraftPhoto[]>(initial);
    return (
      <PersistenceProvider value={db}>
        <PhotoUploader photos={photos} onChange={setPhotos} service={{ prepare }} />
      </PersistenceProvider>
    );
  }
  render(<Harness />);
  return { fileInput: () => document.querySelector('input[type="file"]') as HTMLInputElement };
}

const accept = async (file: File): Promise<PrepareResult> => ({ ok: true, src: `data:image/jpeg;base64,${file.name}` });

describe('PhotoUploader', () => {
  it('adds the chosen photos, the first one being the cover', async () => {
    const { fileInput } = setup(accept);
    await userEvent.upload(fileInput(), [png('a.png'), png('b.png')]);
    const images = await screen.findAllByRole('img');
    expect(images).toHaveLength(2);
    expect(images[0]).toHaveAttribute('src', expect.stringContaining('a.png'));
    expect(screen.getAllByText('Portada')).toHaveLength(1);
  });

  it('shows a progress tile while a photo is processed', async () => {
    let finish: (value: PrepareResult) => void = () => {};
    const { fileInput } = setup(() => new Promise((resolve) => (finish = resolve)));
    await userEvent.upload(fileInput(), png('a.png'));
    expect(await screen.findByRole('status', { name: 'Procesando…' })).toBeInTheDocument();
    finish({ ok: true, src: 'data:x' });
    await waitFor(() => expect(screen.queryByRole('status', { name: 'Procesando…' })).not.toBeInTheDocument());
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('tells which files were rejected and why, and keeps the valid ones', async () => {
    const { fileInput } = setup(async (file) =>
      file.name === 'bad.png' ? { ok: false, reason: 'too_large' } : accept(file),
    );
    await userEvent.upload(fileInput(), [png('bad.png'), png('ok.png')]);
    expect(await screen.findByRole('alert')).toHaveTextContent('«bad.png»: pesa más de 5 MB.');
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('removes a photo', async () => {
    const { fileInput } = setup(accept, [
      { key: '1', src: 'data:one' },
      { key: '2', src: 'data:two' },
    ]);
    expect(fileInput()).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Quitar la foto 1' }));
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(1);
    expect(images[0]).toHaveAttribute('src', 'data:two');
  });

  it('reorders photos and moves the cover with them', async () => {
    setup(accept, [
      { key: '1', src: 'data:one' },
      { key: '2', src: 'data:two' },
    ]);
    expect(screen.getByRole('button', { name: 'Mover la foto 1 antes' })).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Mover la foto 2 antes' }));
    const first = screen.getAllByRole('listitem')[0] as HTMLElement;
    expect(within(first).getByRole('img')).toHaveAttribute('src', 'data:two');
    expect(within(first).getByText('Portada')).toBeInTheDocument();
  });

  it('warns when the space is almost used up (80 %)', () => {
    const probe = new MemoryAdapter();
    const db = createPersistence(probe);
    db.reset(getSeedData());
    const used = probe.usage().used;
    setup(accept, [], Math.floor(used / 0.85));
    expect(screen.getByRole('status')).toHaveTextContent('Queda poco espacio para fotos.');
  });

  it('does not warn while there is room', () => {
    setup(accept);
    expect(screen.queryByText('Queda poco espacio para fotos.')).not.toBeInTheDocument();
  });

  it('shows the form error under the photos', () => {
    const db = createPersistence(new MemoryAdapter());
    db.reset(getSeedData());
    render(
      <PersistenceProvider value={db}>
        <PhotoUploader photos={[]} onChange={() => {}} error="Añade al menos una foto de tu mascota." />
      </PersistenceProvider>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Añade al menos una foto');
  });
});
