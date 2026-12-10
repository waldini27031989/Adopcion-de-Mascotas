/** Reason a single field failed validation. Mapped to Spanish messages in i18n/es.ts. */
export type FieldErrorCode =
  | 'required'
  | 'too_long'
  | 'invalid_option'
  | 'contact_required'
  | 'invalid_format'
  | 'contact_taken';

export type FieldErrors<K extends string> = Partial<Record<K, FieldErrorCode>>;

export type ValidationResult<T, K extends string> =
  | { ok: true; value: T }
  | { ok: false; errors: FieldErrors<K> };

export const LIMITS = {
  userName: 80,
  petName: 60,
  description: 500, // PA-04, pending confirmation
  message: 300, // PA-04, pending confirmation
} as const;
