import { useEffect, useId, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Banner } from '../../components/Banner';
import { BrandMark } from '../../components/BrandMark';
import { Button } from '../../components/Button';
import { TextLink } from '../../components/TextLink';
import { cardClass } from '../../components/surfaces';
import { usePersistenceValue } from '../../hooks/persistenceContext';
import { useSession } from '../../hooks/sessionContext';
import { es } from '../../i18n/es';
import type { AuthService } from '../../services';
import { RestoreDemoButton } from '../demo/RestoreDemoDialog';
import { RegisterForm } from './RegisterForm';
import { UserPicker } from './UserPicker';

interface LoginPageProps {
  auth: AuthService;
  /** Where to go once there is a session. */
  homePath: string;
  /** Public landing page route to return to. */
  landingPath?: string;
}

/** Access screen: pick an existing user or register (RF-001, RF-002). */
export function LoginPage({ auth, homePath, landingPath }: LoginPageProps) {
  const { user, notice } = useSession();
  const users = usePersistenceValue((db) => db.users.get());
  const pets = usePersistenceValue((db) => db.pets.get());
  const [registering, setRegistering] = useState(false);
  const headingId = useId();
  const formRef = useRef<HTMLElement>(null);
  const registerButtonRef = useRef<HTMLButtonElement>(null);
  const wasRegistering = useRef(false);

  // Focus moves into the form when it opens and back to its button when it closes.
  useEffect(() => {
    if (registering) {
      formRef.current?.querySelector<HTMLElement>('input')?.focus();
    } else if (wasRegistering.current) {
      registerButtonRef.current?.focus();
    }
    wasRegistering.current = registering;
  }, [registering]);
  const [noticeDismissed, setNoticeDismissed] = useState(false);

  if (user) return <Navigate to={homePath} replace />;

  const petCounts = new Map<string, number>();
  for (const pet of pets) petCounts.set(pet.ownerId, (petCounts.get(pet.ownerId) ?? 0) + 1);

  return (
    <div className="flex min-h-dvh flex-col bg-chalk">
      <header className="on-dark bg-plum text-chalk shadow-card">
        <div className="mx-auto flex w-full max-w-page items-center justify-center pad-safe-x py-3">
          <BrandMark tone="inverse" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center gap-6 pad-safe-x py-8 md:py-12">
        {landingPath && (
          <TextLink to={landingPath} variant="back">
            {es.auth.backHome}
          </TextLink>
        )}

        {notice === 'user_missing' && !noticeDismissed && (
          <Banner tone="warning" onDismiss={() => setNoticeDismissed(true)} dismissLabel={es.auth.dismiss}>
            {es.auth.sessionMissing}
          </Banner>
        )}

        {registering ? (
          <section
            ref={formRef}
            aria-labelledby={headingId}
            onKeyDown={(event) => event.key === 'Escape' && setRegistering(false)}
            className={`animate-rise-in flex flex-col gap-4 p-5 ${cardClass}`}
          >
            <h1 id={headingId} className="font-display text-2xl font-bold text-plum">
              {es.auth.registerTitle}
            </h1>
            <RegisterForm auth={auth} onCancel={() => setRegistering(false)} />
          </section>
        ) : (
          <>
            <div className="flex flex-col gap-1">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-plum">{es.auth.heading}</h1>
              <p className="text-base text-ink-soft">{es.auth.subtitle}</p>
            </div>

            <UserPicker users={users} petCounts={petCounts} onPick={(picked) => auth.signIn(picked.id)} />

            <div className="flex items-center gap-3 text-ink-soft" aria-hidden>
              <span className="h-px flex-1 bg-chalk-300" />
              {es.auth.or}
              <span className="h-px flex-1 bg-chalk-300" />
            </div>
            <Button ref={registerButtonRef} variant="secondary" onClick={() => setRegistering(true)}>
              {es.auth.register}
            </Button>
          </>
        )}

        <div className="flex flex-col gap-3 pt-1">
          <p className="text-hint font-medium text-ink-soft">{es.auth.noPassword}</p>
          <RestoreDemoButton className="self-start" />
        </div>
      </main>
    </div>
  );
}
