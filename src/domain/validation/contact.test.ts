import { describe, expect, it } from 'vitest';
import { contactKeys, normalizeEmail, normalizePhone } from './contact';

describe('contact comparison keys (D-27)', () => {
  it('compares phones by digits only', () => {
    expect(normalizePhone('+591 70000001')).toBe(normalizePhone('591-7000-0001'));
  });

  it('compares emails ignoring case and surrounding spaces', () => {
    expect(normalizeEmail(' Ana@Mail.COM ')).toBe('ana@mail.com');
  });

  it('does not equate a local number with one that has the country prefix', () => {
    expect(normalizePhone('70000001')).not.toBe(normalizePhone('+591 70000001'));
  });

  it('lists a key per channel in use', () => {
    expect(contactKeys({ phone: '1 2', email: null })).toEqual(['phone:12']);
    expect(contactKeys({ phone: null, email: 'A@b.co' })).toEqual(['email:a@b.co']);
  });
});
