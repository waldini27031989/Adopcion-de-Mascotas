import { checkContact, checkRequiredText, cleanText } from './fields';
import { LIMITS, type FieldErrors, type ValidationResult } from './result';

export interface UserFormInput {
  name?: unknown;
  phone?: unknown;
  email?: unknown;
}

export interface UserFormValue {
  name: string;
  phone: string | null;
  email: string | null;
}

export type UserFormField = 'name' | 'phone' | 'email' | 'contact';

/** Validates registration: a name and at least a valid phone or email (INV-05, 03 §4.1). */
export function validateUserForm(input: UserFormInput): ValidationResult<UserFormValue, UserFormField> {
  const errors: FieldErrors<UserFormField> = {};
  const name = cleanText(input.name);
  const nameError = checkRequiredText(name, LIMITS.userName);
  if (nameError) errors.name = nameError;

  const { phone, email, errors: contactErrors } = checkContact(input.phone, input.email);
  Object.assign(errors, contactErrors);

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, value: { name, phone, email } };
}
