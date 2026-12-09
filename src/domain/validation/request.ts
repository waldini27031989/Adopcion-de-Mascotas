import { cleanText } from './fields';
import { LIMITS, type ValidationResult } from './result';

/** Validates the optional adoption request message (RF-014): empty becomes null, max 300. */
export function validateRequestMessage(input: unknown): ValidationResult<string | null, 'message'> {
  const message = cleanText(input);
  if (message.length > LIMITS.message) return { ok: false, errors: { message: 'too_long' } };
  return { ok: true, value: message === '' ? null : message };
}
