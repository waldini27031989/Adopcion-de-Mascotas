import { createSessionStore } from './sessionStore';

export * from './sessionStore';

/** Session of the current browser tab. */
export const session = createSessionStore(sessionStorage);
