import { describe, expect, it } from 'vitest';
import { validatePetForm, type PetFormInput } from './pet';
import { validateRequestMessage } from './request';
import { validateUserForm } from './user';

const validPet: PetFormInput = {
  name: ' Luna ',
  species: 'dog',
  lifeStage: 'adult',
  sex: 'female',
  description: 'Calm and friendly.',
  zoneId: 'cochabamba--albarrancho',
  contactName: 'Ana',
  contactPhone: '+591 70000001',
  contactEmail: '',
};

describe('validatePetForm', () => {
  it('accepts a complete form, trims text and maps empty optionals to null', () => {
    const result = validatePetForm(validPet);
    expect(result).toMatchObject({
      ok: true,
      value: { name: 'Luna', contact: { name: 'Ana', phone: '+591 70000001', email: null }, size: null, vaccinated: null },
    });
  });

  it.each(['rabbit', 'DOG', ''])('rejects species %j (RN-001)', (species) => {
    const result = validatePetForm({ ...validPet, species });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.species).toBeDefined();
  });

  it.each(['name', 'species', 'lifeStage', 'sex', 'description', 'zoneId', 'contactName'] as const)(
    'requires %s (RN-015)',
    (field) => {
      const result = validatePetForm({ ...validPet, [field]: '  ' });
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.errors[field]).toBeDefined();
    },
  );

  it('requires a phone or an email in the contact (RN-015)', () => {
    const result = validatePetForm({ ...validPet, contactPhone: ' ', contactEmail: null });
    expect(result).toEqual({ ok: false, errors: { contact: 'contact_required' } });
  });

  it('accepts an email without a phone', () => {
    expect(validatePetForm({ ...validPet, contactPhone: '', contactEmail: 'a@b.co' }).ok).toBe(true);
  });

  it('enforces the 500-character description limit (CA-022)', () => {
    expect(validatePetForm({ ...validPet, description: 'x'.repeat(500) }).ok).toBe(true);
    const result = validatePetForm({ ...validPet, description: 'x'.repeat(501) });
    expect(result).toEqual({ ok: false, errors: { description: 'too_long' } });
  });

  it('enforces the 60-character name limit', () => {
    const result = validatePetForm({ ...validPet, name: 'x'.repeat(61) });
    expect(result).toEqual({ ok: false, errors: { name: 'too_long' } });
  });

  it('keeps markup verbatim so it can be rendered as text (CA-022)', () => {
    const result = validatePetForm({ ...validPet, description: '<script>alert(1)</script>' });
    expect(result).toMatchObject({ ok: true, value: { description: '<script>alert(1)</script>' } });
  });

  it('rejects invalid optional values but accepts "unknown"', () => {
    expect(validatePetForm({ ...validPet, vaccinated: 'maybe' }).ok).toBe(false);
    expect(validatePetForm({ ...validPet, vaccinated: 'unknown' })).toMatchObject({
      ok: true,
      value: { vaccinated: 'unknown' },
    });
  });

  it('tolerates non-string input without throwing', () => {
    expect(validatePetForm({ name: 42, species: {}, description: null }).ok).toBe(false);
  });
});

describe('validateUserForm', () => {
  it('accepts a name with only an email', () => {
    expect(validateUserForm({ name: 'Marta', email: 'm@x.co' })).toEqual({
      ok: true,
      value: { name: 'Marta', phone: null, email: 'm@x.co' },
    });
  });

  it('requires a name and one contact channel (INV-05)', () => {
    expect(validateUserForm({ name: '', phone: '' })).toEqual({
      ok: false,
      errors: { name: 'required', contact: 'contact_required' },
    });
  });

  it.each(['12345', 'abc12345678', '+591 7000 0001 ext', '1'.repeat(16)])('rejects the phone %j', (phone) => {
    expect(validateUserForm({ name: 'Marta', phone })).toEqual({ ok: false, errors: { phone: 'invalid_format' } });
  });

  it.each(['+591 70000003', '591-7000-0003', '(4) 4412345'])('accepts the phone %j', (phone) => {
    expect(validateUserForm({ name: 'Marta', phone }).ok).toBe(true);
  });

  it.each(['marta', 'marta@', 'marta@x', 'mar ta@x.co'])('rejects the email %j', (email) => {
    expect(validateUserForm({ name: 'Marta', email })).toEqual({ ok: false, errors: { email: 'invalid_format' } });
  });

  it('applies the same formats to the pet contact', () => {
    const result = validatePetForm({ ...validPet, contactPhone: 'abc', contactEmail: 'nope' });
    expect(result).toEqual({ ok: false, errors: { contactPhone: 'invalid_format', contactEmail: 'invalid_format' } });
  });

  it('rejects names over 80 characters', () => {
    expect(validateUserForm({ name: 'x'.repeat(81), phone: '1' }).ok).toBe(false);
  });
});

describe('validateRequestMessage', () => {
  it('treats an empty message as null', () => {
    expect(validateRequestMessage('  ')).toEqual({ ok: true, value: null });
  });

  it('enforces the 300-character limit (CA-022)', () => {
    expect(validateRequestMessage('x'.repeat(300)).ok).toBe(true);
    expect(validateRequestMessage('x'.repeat(301))).toEqual({ ok: false, errors: { message: 'too_long' } });
  });
});
