/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Reads the real tokens from index.css so the check follows the theme (RNF-018, 04 §3.4).
const css = readFileSync('src/index.css', 'utf8');

function token(name: string): string {
  const hex = css.match(new RegExp(`--color-${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];
  if (!hex) throw new Error(`Missing token --color-${name}`);
  return hex;
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function ratio(a: string, b: string): number {
  const [la, lb] = [luminance(a), luminance(b)];
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** [foreground, background, minimum ratio]: 4.5 for text, 3 for borders and large elements. */
const PAIRS: [string, string, number][] = [
  ['ink', 'chalk', 4.5],
  ['ink-soft', 'chalk', 4.5],
  ['ink-soft', 'chalk-200', 4.5],
  ['plum', 'chalk', 4.5],
  ['plum-500', 'chalk', 4.5],
  ['plum', 'plum-100', 4.5],
  ['ink', 'lime', 4.5],
  ['ink', 'lime-600', 4.5],
  ['plum', 'lime', 4.5],
  ['lime', 'plum', 4.5],
  ['lime', 'ink', 4.5],
  ['chalk', 'plum', 4.5],
  ['chalk', 'plum-500', 4.5],
  ['ok-fg', 'ok-bg', 4.5],
  ['off-fg', 'off-bg', 4.5],
  ['wait-fg', 'wait-bg', 4.5],
  ['no-fg', 'no-bg', 4.5],
  ['surface', 'ok', 4.5],
  ['ink', 'plum-50', 4.5],
  ['ink-soft', 'plum-50', 4.5],
  ['plum-300', 'chalk', 3],
  ['ink', 'chalk', 3],
];

describe('theme contrast (RNF-018)', () => {
  it.each(PAIRS)('%s on %s reaches the minimum ratio', (fg, bg, min) => {
    expect(ratio(token(fg), token(bg))).toBeGreaterThanOrEqual(min);
  });

  it('white on danger reaches 4.5:1', () => {
    expect(ratio('#ffffff', token('danger'))).toBeGreaterThanOrEqual(4.5);
  });
});
