import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAnimatedNavigate } from '../motion/useAnimatedNavigate';
import { AppShell } from '../components/AppShell';
import { RestoreDemoButton } from '../features/demo/RestoreDemoDialog';
import { useSession } from '../hooks/sessionContext';
import type { AuthService } from '../services';

interface RequireSessionProps {
  auth: AuthService;
  loginPath: string;
  navLinks: ReadonlyArray<{ to: string; label: string; badge?: number }>;
}

/**
 * Guard: every screen except access needs a session (RN-002). A session whose user no longer
 * exists is ended and the tab goes back to access with a notice (D-32).
 */
export function RequireSession({ auth, loginPath, navLinks }: RequireSessionProps) {
  const { userId, user } = useSession();
  const navigate = useAnimatedNavigate();
  const staleSession = userId !== null && user === null;

  useEffect(() => {
    if (staleSession) auth.resolveSession();
  }, [staleSession, auth]);

  if (userId === null || staleSession) return <Navigate to={loginPath} replace />;
  if (user === null) return null;

  return (
    <AppShell
      userName={user.name}
      navLinks={navLinks}
      footer={<RestoreDemoButton />}
      onSignOut={() => {
        auth.signOut();
        navigate(loginPath, { replace: true });
      }}
    >
      <Outlet />
    </AppShell>
  );
}
