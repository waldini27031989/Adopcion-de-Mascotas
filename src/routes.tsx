import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireSession } from './app/RequireSession';
import { LoginPage } from './features/auth/LoginPage';
import { ExplorePage } from './features/browse/ExplorePage';
import { EditPetPage } from './features/pets/EditPetPage';
import { MyPetsPage } from './features/pets/MyPetsPage';
import { PublishPetPage } from './features/pets/PublishPetPage';
import { es } from './i18n/es';
import type { AuthService } from './services';

// Hash routes (AD-03); see 04 §8.1 for the full map. Screens join as their iterations arrive.
export const PATHS = {
  login: '/acceso',
  explore: '/explorar',
  publish: '/publicar',
  myPets: '/mis-mascotas',
  editPet: '/mis-mascotas/:id/editar',
} as const;

const editPath = (petId: string) => `/mis-mascotas/${petId}/editar`;

const NAV_LINKS = [
  { to: PATHS.explore, label: es.nav.explore },
  { to: PATHS.publish, label: es.nav.publish },
  { to: PATHS.myPets, label: es.nav.myPets },
];

export function AppRoutes({ auth }: { auth: AuthService }) {
  return (
    <Routes>
      <Route path={PATHS.login} element={<LoginPage auth={auth} homePath={PATHS.explore} />} />
      <Route element={<RequireSession auth={auth} loginPath={PATHS.login} navLinks={NAV_LINKS} />}>
        <Route path={`${PATHS.explore}/*`} element={<ExplorePage />} />
        <Route path={PATHS.publish} element={<PublishPetPage myPetsPath={PATHS.myPets} />} />
        <Route path={PATHS.myPets} element={<MyPetsPage publishPath={PATHS.publish} editPath={editPath} />} />
        <Route path={PATHS.editPet} element={<EditPetPage myPetsPath={PATHS.myPets} />} />
      </Route>
      <Route path="*" element={<Navigate to={PATHS.explore} replace />} />
    </Routes>
  );
}
