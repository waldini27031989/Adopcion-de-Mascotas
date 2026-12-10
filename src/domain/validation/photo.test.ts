import { describe, expect, it } from 'vitest';
import { PHOTO_LIMITS, fitWithin, isNearLimit, validatePhotoFile } from './photo';

describe('validatePhotoFile (D-40, RNF-013)', () => {
  it('accepts JPEG, PNG and WebP up to 5 MB', () => {
    for (const type of ['image/jpeg', 'image/png', 'image/webp']) {
      expect(validatePhotoFile({ type, size: PHOTO_LIMITS.maxBytes })).toBeNull();
    }
  });

  it('rejects other formats', () => {
    expect(validatePhotoFile({ type: 'image/gif', size: 100 })).toBe('unsupported_format');
    expect(validatePhotoFile({ type: 'application/pdf', size: 100 })).toBe('unsupported_format');
    expect(validatePhotoFile({ type: '', size: 100 })).toBe('unsupported_format');
  });

  it('rejects files over 5 MB', () => {
    expect(validatePhotoFile({ type: 'image/png', size: PHOTO_LIMITS.maxBytes + 1 })).toBe('too_large');
  });

  it('rejects empty files', () => {
    expect(validatePhotoFile({ type: 'image/png', size: 0 })).toBe('unreadable');
  });
});

describe('fitWithin', () => {
  it('shrinks the longer side to the limit and keeps the ratio', () => {
    expect(fitWithin(4000, 3000, 1280)).toEqual({ width: 1280, height: 960 });
    expect(fitWithin(3000, 4000, 1280)).toEqual({ width: 960, height: 1280 });
  });

  it('does not enlarge small images', () => {
    expect(fitWithin(800, 600, 1280)).toEqual({ width: 800, height: 600 });
  });

  it('never returns a zero side', () => {
    expect(fitWithin(10_000, 1, 1280)).toEqual({ width: 1280, height: 1 });
  });
});

describe('isNearLimit (80 % warning)', () => {
  it('warns from 80 % of the capacity', () => {
    expect(isNearLimit(79, 100)).toBe(false);
    expect(isNearLimit(80, 100)).toBe(true);
    expect(isNearLimit(100, 100)).toBe(true);
  });

  it('does not warn without a known capacity', () => {
    expect(isNearLimit(10, 0)).toBe(false);
    expect(isNearLimit(10, Number.POSITIVE_INFINITY)).toBe(false);
  });
});
