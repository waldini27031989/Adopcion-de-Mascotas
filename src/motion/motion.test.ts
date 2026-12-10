import { describe, expect, it } from 'vitest';
import { releaseVelocity } from './index';

describe('releaseVelocity', () => {
  it('is the speed of the last samples in px/s', () => {
    expect(releaseVelocity([[0, 0], [100, 50]], 120)).toBe(500);
  });

  it('is zero when the pointer rested before release', () => {
    expect(releaseVelocity([[0, 0], [100, 50]], 400)).toBe(0);
  });

  it('is zero without samples', () => {
    expect(releaseVelocity([], 0)).toBe(0);
  });
});
