// Contact formats and comparison keys (03 §4.1, RF-002, D-27).

const PHONE_CHARS = /^\+?[\d\s\-()]+$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX = 120;

export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Digits, spaces, "-", "(", ")" and an optional leading "+"; 7 to 15 digits. */
export function isValidPhone(phone: string): boolean {
  const digits = normalizePhone(phone).length;
  return PHONE_CHARS.test(phone) && digits >= 7 && digits <= 15;
}

export function isValidEmail(email: string): boolean {
  return email.length <= EMAIL_MAX && EMAIL.test(email);
}

/** Comparison keys of a contact; two users may not share any (D-27, INV-05). */
export function contactKeys(contact: { phone: string | null; email: string | null }): string[] {
  const keys: string[] = [];
  if (contact.phone !== null) keys.push(`phone:${normalizePhone(contact.phone)}`);
  if (contact.email !== null) keys.push(`email:${normalizeEmail(contact.email)}`);
  return keys;
}
