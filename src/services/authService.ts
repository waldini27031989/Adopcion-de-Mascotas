import { DomainError } from '../domain/errors';
import type { User } from '../domain/types';
import { contactKeys } from '../domain/validation/contact';
import type { FieldErrors } from '../domain/validation/result';
import { validateUserForm, type UserFormField, type UserFormInput } from '../domain/validation/user';
import type { Persistence } from '../data/persistence';
import { newId } from '../lib/id';
import type { SessionStore } from '../session';

export type RegisterResult =
  | { ok: true; user: User }
  | {
      ok: false;
      errors: FieldErrors<UserFormField>;
      /** Set when the contact belongs to an existing user, so the UI can suggest picking them (D-27). */
      existingUser?: User;
    };

export interface AuthService {
  /** All users, for the access screen (RF-001). */
  listUsers(): readonly User[];
  /** Creates a user with minimal data and opens the session of this tab (RF-002). */
  register(input: UserFormInput): RegisterResult;
  /** Opens the session of this tab as an existing user (RF-001). */
  signIn(userId: string): User;
  /** Ends this tab's session only (RF-003). */
  signOut(): void;
  /**
   * Checks that the tab's session still points to an existing user. If not, ends it and leaves a
   * notice for the access screen (D-32). Returns the active user, or null.
   */
  resolveSession(): User | null;
}

export function createAuthService(db: Persistence, session: SessionStore): AuthService {
  return {
    listUsers: () => db.users.get(),

    register(input) {
      const checked = validateUserForm(input);
      if (!checked.ok) return { ok: false, errors: checked.errors };
      const { name, phone, email } = checked.value;

      // The uniqueness check runs on fresh data inside the transaction, so a user registered a
      // moment ago in another tab is seen (D-27, RN-022).
      const outcome = db.transact((tx) => {
        const keys = new Set(contactKeys({ phone, email }));
        const existing = tx.users.get().find((u) => contactKeys(u).some((key) => keys.has(key)));
        if (existing) return { existing };
        const id = newId();
        return { created: tx.users.create({ name, phone, email, isSample: false }, id, id) };
      });

      if ('existing' in outcome) {
        return { ok: false, errors: { contact: 'contact_taken' }, existingUser: outcome.existing };
      }
      session.setUserId(outcome.created.id);
      return { ok: true, user: outcome.created };
    },

    signIn(userId) {
      const user = db.users.getById(userId);
      if (!user) throw new DomainError('not_found');
      session.setUserId(user.id);
      return user;
    },

    signOut: () => session.clear(),

    resolveSession() {
      const userId = session.getUserId();
      if (userId === null) return null;
      const user = db.users.getById(userId);
      if (user) return user;
      session.clear();
      session.setNotice('user_missing');
      return null;
    },
  };
}
