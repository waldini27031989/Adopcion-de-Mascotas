import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Toast } from '../../components/Toast';
import { es } from '../../i18n/es';

/** Placeholder of «Mis mascotas»; the list and its actions arrive in IMP-10. Confirms a fresh publication. */
export function MyPetsPage() {
  const location = useLocation();
  const published = (location.state as { published?: string } | null)?.published;
  const [dismissed, setDismissed] = useState(false);

  return (
    <section className="flex flex-col gap-3">
      {published && !dismissed && (
        <Toast tone="exito" message={es.petForm.published(published)} onDismiss={() => setDismissed(true)} />
      )}
      <h1 className="font-display text-3xl font-extrabold text-plum">{es.myPets.title}</h1>
      <p className="text-ink-soft">{es.myPets.soon}</p>
    </section>
  );
}
