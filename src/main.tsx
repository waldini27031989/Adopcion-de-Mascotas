import { LazyMotion } from 'motion/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import './index.css';
import { App } from './App';
import { ErrorState } from './components/ErrorState';
import { RestoreDemoButton } from './features/demo/RestoreDemoDialog';
import { bootstrap } from './data/boot';
import { persistence } from './data/persistence';
import { es } from './i18n/es';
import { installPopstateTransitions } from './motion/popstateTransitions';
import { PATHS } from './routes';
import { authService } from './services';
import { session } from './session';

const root = createRoot(document.getElementById('root')!);

// Startup (RF-021): seed only if nothing is saved; damaged data is reported, never overwritten.
if (bootstrap(persistence) === 'corrupt') {
  root.render(
    <ErrorState
      title={es.startup.corruptTitle}
      text={es.startup.corruptText}
      action={<RestoreDemoButton onRestored={() => window.location.reload()} />}
    />,
  );
} else {
  installPopstateTransitions({ lateral: [PATHS.catalog, PATHS.exploration, PATHS.map] }); // back and forward animate like any other screen change (VD-22)
  persistence.startSync(); // one `storage` listener for the whole tab (RF-020)
  root.render(
    <StrictMode>
      {/* Motion features load once here; components use the lightweight `m` elements (VD-21). */}
      <LazyMotion features={() => import('./motionFeatures').then((module) => module.default)} strict>
        {/* Router updates are applied at once so a view transition can capture the new screen. */}
        <HashRouter useTransitions={false}>
          <App db={persistence} session={session} auth={authService} />
        </HashRouter>
      </LazyMotion>
    </StrictMode>,
  );
}
