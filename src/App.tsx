import { ErrorBoundary } from './app/ErrorBoundary';
import type { Persistence } from './data/persistence';
import { NavigationTracker } from './motion/NavigationTracker';
import { PersistenceProvider } from './hooks/persistenceContext';
import { SessionProvider } from './hooks/sessionContext';
import { AppRoutes } from './routes';
import type { AuthService } from './services';
import type { SessionStore } from './session';

interface AppProps {
  db: Persistence;
  session: SessionStore;
  auth: AuthService;
}

/** Providers and routes. The router itself is supplied by the caller (hash router in main, memory router in tests). */
export function App({ db, session, auth }: AppProps) {
  return (
    <PersistenceProvider value={db}>
      <SessionProvider value={session}>
        <ErrorBoundary>
          <NavigationTracker />
          <AppRoutes auth={auth} />
        </ErrorBoundary>
      </SessionProvider>
    </PersistenceProvider>
  );
}
