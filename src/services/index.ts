import { persistence } from '../data/persistence';
import { session } from '../session';
import { createAuthService } from './authService';

export type { AuthService, RegisterResult } from './authService';

/** Application services, wired to the real persistence and the tab's session. */
export const authService = createAuthService(persistence, session);
