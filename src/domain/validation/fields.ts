import { isValidEmail, isValidPhone } from './contact';
import type { FieldErrorCode } from './result';

/** Trims user text; non-strings count as empty. Content is kept verbatim otherwise (RNF-004). */
export function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** Empty text becomes null (03 §1: no data is null, never ""). */
export function textOrNull(value: unknown): string | null {
  const text = cleanText(value);
  return text === '' ? null : text;
}

export function checkRequiredText(text: string, max: number): FieldErrorCode | null {
  if (text === '') return 'required';
  if (text.length > max) return 'too_long';
  return null;
}

export function checkOption<T extends string>(
  value: unknown,
  options: readonly T[],
): value is T {
  return typeof value === 'string' && (options as readonly string[]).includes(value);
}

export interface ContactInput {
  phone: string | null;
  email: string | null;
}

export interface ContactCheck {
  phone: string | null;
  email: string | null;
  errors: { phone?: FieldErrorCode; email?: FieldErrorCode; contact?: FieldErrorCode };
}

/** Shared by the user and pet forms: at least one channel, each with a valid format (RN-015, RF-002). */
export function checkContact(rawPhone: unknown, rawEmail: unknown): ContactCheck {
  const phone = textOrNull(rawPhone);
  const email = textOrNull(rawEmail);
  const errors: ContactCheck['errors'] = {};
  if (phone === null && email === null) errors.contact = 'contact_required';
  if (phone !== null && !isValidPhone(phone)) errors.phone = 'invalid_format';
  if (email !== null && !isValidEmail(email)) errors.email = 'invalid_format';
  return { phone, email, errors };
}
