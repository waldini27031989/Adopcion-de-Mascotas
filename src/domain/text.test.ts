import { describe, expect, it } from 'vitest';
import { normalizeText, toTitleCase } from './text';

describe('normalizeText', () => {
  it('removes accents, lowercases and trims', () => {
    expect(normalizeText('  Urkupiña ÁÉÍ ')).toBe('urkupina aei');
  });
});

describe('toTitleCase', () => {
  it('turns upper-case zone names into readable ones', () => {
    expect(toTitleCase('ALBARRANCHO')).toBe('Albarrancho');
    expect(toTitleCase('VILLA DE LA CRUZ')).toBe('Villa de la Cruz');
    expect(toTitleCase('URKUPIÑA')).toBe('Urkupiña');
  });
});
