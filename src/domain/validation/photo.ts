// Pure photo rules (D-40, RNF-013). No browser APIs here: the canvas work lives in lib/.

export const PHOTO_LIMITS = {
  /** Largest original file accepted. */
  maxBytes: 5 * 1024 * 1024,
  /** Longest side after shrinking. */
  maxSide: 1280,
  /** Target size of a stored data URL, in characters (about 120 KB of image, 02 §5.3). */
  targetChars: 160_000,
  /** Share of the quota used from which the user is warned (02 §5.3). */
  warnRatio: 0.8,
} as const;

export const ACCEPTED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;

/** Why a file cannot become a photo. Mapped to Spanish messages in i18n/es.ts. */
export type PhotoRejection = 'unsupported_format' | 'too_large' | 'unreadable';

/** Checks format and weight of the original file; null means it can be processed. */
export function validatePhotoFile(file: { type: string; size: number }): PhotoRejection | null {
  if (!(ACCEPTED_PHOTO_TYPES as readonly string[]).includes(file.type)) return 'unsupported_format';
  if (file.size > PHOTO_LIMITS.maxBytes) return 'too_large';
  if (file.size === 0) return 'unreadable';
  return null;
}

/** Size that keeps the aspect ratio with the longer side at most `maxSide`; never enlarges. */
export function fitWithin(width: number, height: number, maxSide: number): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxSide) return { width, height };
  const scale = maxSide / longest;
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** True when the storage is at or past the warning share of its capacity. */
export function isNearLimit(used: number, capacity: number): boolean {
  return capacity > 0 && used / capacity >= PHOTO_LIMITS.warnRatio;
}
