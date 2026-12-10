import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireSession } from './app/RequireSession';
import { LoginPage } from './features/auth/LoginPage';
import { ExplorePage } from './features/browse/ExplorePage';
import type { AuthService } from './services';

// Hash routes (AD-03); see 04 §8.1 for the full map. Screens join as their iterations arrive.
export const PATHS = {
  login: '/acceso',
  explore: '/explorar',
} as const;

export function AppRoutes({ auth }: { auth: AuthService }) {
  return (
    <Routes>
      <Route path={PATHS.login} element={<LoginPage auth={auth} homePath={PATHS.explore} />} />
      <Route element={<RequireSession auth={auth} loginPath={PATHS.login} />}>
        <Route path={`${PATHS.explore}/*`} element={<ExplorePage />} />
      </Route>
      <Route path="*" element={<Navigate to={PATHS.explore} replace />} />
    </Routes>
  );
}
