import { describe, expect, it } from 'vitest';
import { DomainError } from './errors';

describe('DomainError', () => {
  it('carries its code and is an Error', () => {
    const error = new DomainError('version_conflict');
    expect(error).toBeInstanceOf(Error);
    expect(error.code).toBe('version_conflict');
  });
});
