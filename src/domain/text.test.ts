import { describe, expect, it } from 'vitest';
import { normalizeText } from './text';

describe('normalizeText', () => {
  it('removes accents, lowercases and trims', () => {
    expect(normalizeText('  Urkupiña ÁÉÍ ')).toBe('urkupina aei');
  });
});
