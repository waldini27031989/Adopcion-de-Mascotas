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
