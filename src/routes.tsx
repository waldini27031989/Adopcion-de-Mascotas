import { Compass, Heart, Inbox, PawPrint, Plus } from 'lucide-react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireSession } from './app/RequireSession';
import { LoginPage } from './features/auth/LoginPage';
import { HomePage } from './features/home/HomePage';
import { BrowseLayout } from './features/browse/BrowseLayout';
import { CatalogView } from './features/browse/CatalogView';
import { ExplorationView } from './features/browse/ExplorationView';
import { MapViewLazy } from './features/browse/MapViewLazy';
import type { ViewOption } from './features/browse/ViewSwitcher';
import { FavoritesPage } from './features/favorites/FavoritesPage';
import { MyRequestsPage } from './features/requests/MyRequestsPage';
import { ReceivedRequestsPage } from './features/requests/ReceivedRequestsPage';
import { PetDetailPage } from './features/pet-detail/PetDetailPage';
import { EditPetPage } from './features/pets/EditPetPage';
import { MyPetsPage } from './features/pets/MyPetsPage';
import { PublishPetPage } from './features/pets/PublishPetPage';
import { useLastView } from './hooks/useBrowseFilters';
import { useSession } from './hooks/sessionContext';
import { useOwnerNotices, useRequesterNoticeIds } from './hooks/useNotices';
import { es } from './i18n/es';
import type { AuthService } from './services';

// Hash routes (AD-03); see 04 §8.1 for the full map. Screens join as their iterations arrive.
export const PATHS = {
  home: '/',
  login: '/acceso',
  explore: '/explorar',
  catalog: '/explorar/catalogo',
  exploration: '/explorar/exploracion',
  map: '/explorar/mapa',
  pet: '/mascotas/:id',
  publish: '/publicar',
  myPets: '/mis-mascotas',
  editPet: '/mis-mascotas/:id/editar',
  favorites: '/favoritos',
  myRequests: '/mis-solicitudes',
  petRequests: '/mis-mascotas/:id/solicitudes',
} as const;

const petPath = (petId: string) => `/mascotas/${petId}`;

const VIEWS: readonly ViewOption[] = [
  { id: 'catalog', to: PATHS.catalog, enabled: true },
  { id: 'cards', to: PATHS.exploration, enabled: true },
  { id: 'map', to: PATHS.map, enabled: true },
];

/** Path of the Explore view the tab was last on; exploration the first time. */
function useExplorePath(): string {
  const { view } = useLastView();
  return VIEWS.find((option) => option.id === view)?.to ?? PATHS.exploration;
}

/** «Explorar» opens the view the tab was last on; exploration the first time. */
function ExploreIndex() {
  return <Navigate to={useExplorePath()} replace />;
}

const requestsPath = (petId: string) => `/mis-mascotas/${petId}/solicitudes`;
const editPath = (petId: string) => `/mis-mascotas/${petId}/editar`;



export function AppRoutes({ auth }: { auth: AuthService }) {
  const { userId } = useSession();
  // «Back» links return to the Explore view the tab was last on (exploration by default).
  const explorePath = useExplorePath();
  const { total: newRequests } = useOwnerNotices(userId ?? '');
  const resolved = useRequesterNoticeIds(userId ?? '').length;
  // «Mis mascotas» shows the unseen pending requests, live (RF-015, 04 §8.2).
  const navLinks = [
    { to: PATHS.explore, label: es.nav.explore, icon: Compass },
    { to: PATHS.myRequests, label: es.myRequests.nav, badge: resolved, icon: Inbox },
    { to: PATHS.favorites, label: es.nav.favorites, icon: Heart, placement: 'menu' as const },
    { to: PATHS.publish, label: es.nav.publish, shortLabel: es.nav.publishShort, icon: Plus, placement: 'primary' as const },
    { to: PATHS.myPets, label: es.nav.myPets, shortLabel: es.nav.myPetsShort, badge: newRequests, icon: PawPrint },
  ];
  return (
    <Routes>
      <Route path={PATHS.home} element={<HomePage loginPath={PATHS.login} explorePath={PATHS.explore} />} />
      <Route path={PATHS.login} element={<LoginPage auth={auth} homePath={PATHS.explore} landingPath={PATHS.home} />} />
      <Route element={<RequireSession auth={auth} loginPath={PATHS.login} navLinks={navLinks} />}>
        <Route path={PATHS.explore} element={<BrowseLayout views={VIEWS} petPath={petPath} catalogPath={PATHS.catalog} requestsPath={PATHS.myRequests} />}>
          <Route index element={<ExploreIndex />} />
          <Route path="catalogo" element={<CatalogView />} />
          <Route path="exploracion" element={<ExplorationView />} />
          <Route path="mapa" element={<MapViewLazy />} />
        </Route>
        <Route path={PATHS.pet} element={<PetDetailPage explorePath={explorePath} />} />
        <Route path={PATHS.publish} element={<PublishPetPage myPetsPath={PATHS.myPets} />} />
        <Route path={PATHS.myPets} element={<MyPetsPage publishPath={PATHS.publish} editPath={editPath} requestsPath={requestsPath} />} />
        <Route path={PATHS.favorites} element={<FavoritesPage explorePath={explorePath} petPath={petPath} />} />
        <Route path={PATHS.myRequests} element={<MyRequestsPage explorePath={explorePath} petPath={petPath} />} />
        <Route path={PATHS.petRequests} element={<ReceivedRequestsPage myPetsPath={PATHS.myPets} />} />
        <Route path={PATHS.editPet} element={<EditPetPage myPetsPath={PATHS.myPets} />} />
      </Route>
      <Route path="*" element={<Navigate to={userId ? PATHS.explore : PATHS.home} replace />} />
    </Routes>
  );
}
