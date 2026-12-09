import {
  LIFE_STAGES,
  SEXES,
  SIZES,
  SPECIES,
  TRI_STATES,
  type LifeStage,
  type PetContact,
  type Sex,
  type Size,
  type Species,
  type TriState,
} from '../types';
import { checkContact, checkOption, checkRequiredText, cleanText } from './fields';
import { LIMITS, type FieldErrors, type ValidationResult } from './result';

/** Raw form values: anything may be missing or malformed. */
export type PetFormInput = Partial<Record<keyof PetFormValue | 'contactName' | 'contactPhone' | 'contactEmail', unknown>>;

export interface PetFormValue {
  name: string;
  species: Species; // RN-001
  lifeStage: LifeStage;
  sex: Sex;
  description: string;
  zoneId: string;
  contact: PetContact; // RN-015, D-26
  size: Size | null;
  vaccinated: TriState | null;
  sterilized: TriState | null;
  goodWithKids: TriState | null;
  goodWithPets: TriState | null;
}

export type PetFormField =
  | 'name'
  | 'species'
  | 'lifeStage'
  | 'sex'
  | 'description'
  | 'zoneId'
  | 'contactName'
  | 'contactPhone'
  | 'contactEmail'
  | 'contact'
  | 'size'
  | 'vaccinated'
  | 'sterilized'
  | 'goodWithKids'
  | 'goodWithPets';

type OptionalKey = 'size' | 'vaccinated' | 'sterilized' | 'goodWithKids' | 'goodWithPets';

const OPTIONAL_FIELDS: ReadonlyArray<{ key: OptionalKey; options: readonly string[] }> = [
  { key: 'size', options: SIZES },
  { key: 'vaccinated', options: TRI_STATES },
  { key: 'sterilized', options: TRI_STATES },
  { key: 'goodWithKids', options: TRI_STATES },
  { key: 'goodWithPets', options: TRI_STATES },
];

/**
 * Validates the publish/edit form (RN-001, RN-015). Photos and zone existence
 * (INV-04, INV-06) need other data and are checked by the service layer.
 */
export function validatePetForm(input: PetFormInput): ValidationResult<PetFormValue, PetFormField> {
  const errors: FieldErrors<PetFormField> = {};

  const name = cleanText(input.name);
  const nameError = checkRequiredText(name, LIMITS.petName);
  if (nameError) errors.name = nameError;

  if (!checkOption(input.species, SPECIES)) errors.species = input.species ? 'invalid_option' : 'required';
  if (!checkOption(input.lifeStage, LIFE_STAGES)) errors.lifeStage = input.lifeStage ? 'invalid_option' : 'required';
  if (!checkOption(input.sex, SEXES)) errors.sex = input.sex ? 'invalid_option' : 'required';

  const description = cleanText(input.description);
  const descriptionError = checkRequiredText(description, LIMITS.description);
  if (descriptionError) errors.description = descriptionError;

  const zoneId = cleanText(input.zoneId);
  if (zoneId === '') errors.zoneId = 'required';

  const contactName = cleanText(input.contactName);
  const contactNameError = checkRequiredText(contactName, LIMITS.userName);
  if (contactNameError) errors.contactName = contactNameError;
  const { phone, email, errors: contactErrors } = checkContact(input.contactPhone, input.contactEmail);
  if (contactErrors.contact) errors.contact = contactErrors.contact;
  if (contactErrors.phone) errors.contactPhone = contactErrors.phone;
  if (contactErrors.email) errors.contactEmail = contactErrors.email;

  const optional: Partial<Record<OptionalKey, string | null>> = {};
  for (const { key, options } of OPTIONAL_FIELDS) {
    const raw = input[key];
    if (raw === undefined || raw === null || raw === '') {
      optional[key] = null;
    } else if (checkOption(raw, options)) {
      optional[key] = raw;
    } else {
      errors[key] = 'invalid_option';
    }
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      name,
      species: input.species as Species,
      lifeStage: input.lifeStage as LifeStage,
      sex: input.sex as Sex,
      description,
      zoneId,
      contact: { name: contactName, phone, email },
      size: optional.size as Size | null,
      vaccinated: optional.vaccinated as TriState | null,
      sterilized: optional.sterilized as TriState | null,
      goodWithKids: optional.goodWithKids as TriState | null,
      goodWithPets: optional.goodWithPets as TriState | null,
    },
  };
}
