import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Banner } from '../../components/Banner';
import { BrandMark } from '../../components/BrandMark';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { usePersistenceValue } from '../../hooks/persistenceContext';
import { useSession } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import { assetUrl } from '../../lib/assetUrl';
import type { AuthService } from '../../services';
import { RegisterForm } from './RegisterForm';
import { UserPicker } from './UserPicker';

// Decorative mosaic of the demo pets (04 §9.1); not content, so the images have empty alt text.
const HERO_PHOTOS = [
  'seed/pets/pet-luna-1.jpg',
  'seed/pets/pet-simba-1.jpg',
  'seed/pets/pet-max-1.jpg',
  'seed/pets/pet-michi-1.jpg',
];

interface LoginPageProps {
  auth: AuthService;
  /** Where to go once there is a session. */
  homePath: string;
}

/** Access screen: pick an existing user or register (RF-001, RF-002). The only screen without a session. */
export function LoginPage({ auth, homePath }: LoginPageProps) {
  const { user, notice } = useSession();
  const users = usePersistenceValue((db) => db.users.get());
  const pets = usePersistenceValue((db) => db.pets.get());
  const [registering, setRegistering] = useState(false);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  if (user) return <Navigate to={homePath} replace />;

  const petCounts = new Map<string, number>();
  for (const pet of pets) petCounts.set(pet.ownerId, (petCounts.get(pet.ownerId) ?? 0) + 1);

  return (
    <div className="grid min-h-screen md:grid-cols-2">
      <section className="on-dark flex flex-col gap-6 bg-plum p-6 text-chalk md:justify-center md:p-12">
        <BrandMark tone="inverse" />
        <h1 className="font-display text-4xl font-extrabold leading-tight text-lime md:text-5xl">{es.app.tagline}</h1>
        <div className="hidden grid-cols-2 gap-3 md:grid" aria-hidden>
          {HERO_PHOTOS.map((photo) => (
            <img key={photo} src={assetUrl(photo)} alt="" className="aspect-[4/3] w-full rounded-card object-cover" />
          ))}
        </div>
      </section>

      <main className="flex flex-col justify-center gap-6 p-6 md:p-12">
        {notice === 'user_missing' && !noticeDismissed && (
          <Banner tone="warning" onDismiss={() => setNoticeDismissed(true)} dismissLabel={es.auth.dismiss}>
            {es.auth.sessionMissing}
          </Banner>
        )}
        <h2 className="font-display text-2xl font-semibold text-plum">{es.auth.heading}</h2>
        <UserPicker users={users} petCounts={petCounts} onPick={(picked) => auth.signIn(picked.id)} />
        <div className="flex items-center gap-3 text-ink-soft" aria-hidden>
          <span className="h-px flex-1 bg-chalk-300" />
          {es.auth.or}
          <span className="h-px flex-1 bg-chalk-300" />
        </div>
        <Button variant="secondary" onClick={() => setRegistering(true)}>
          {es.auth.register}
        </Button>
        <p className="text-sm font-medium text-ink-soft">{es.auth.noPassword}</p>
      </main>

      {registering && (
        <Dialog title={es.auth.registerTitle} closeLabel={es.auth.cancel} onClose={() => setRegistering(false)}>
          <RegisterForm auth={auth} onCancel={() => setRegistering(false)} />
        </Dialog>
      )}
    </div>
  );
}
