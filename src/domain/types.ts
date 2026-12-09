// Domain types and enumerations (03 §2 and §4). Enum values are English in data (MD-02);
// Spanish labels live in i18n/es.ts.

export const SPECIES = ['dog', 'cat'] as const;
export const LIFE_STAGES = ['puppy', 'young', 'adult', 'senior'] as const;
export const SEXES = ['male', 'female'] as const;
export const SIZES = ['small', 'medium', 'large'] as const;
export const TRI_STATES = ['yes', 'no', 'unknown'] as const;
export const PHOTO_KINDS = ['static', 'data'] as const;
export const REQUEST_STATUSES = ['pending', 'accepted', 'rejected'] as const;
export const CLOSE_REASONS = ['pet_adopted', 'pet_unavailable'] as const;

export type Species = (typeof SPECIES)[number];
export type LifeStage = (typeof LIFE_STAGES)[number];
export type Sex = (typeof SEXES)[number];
export type Size = (typeof SIZES)[number];
export type TriState = (typeof TRI_STATES)[number];
export type PhotoKind = (typeof PHOTO_KINDS)[number];
export type RequestStatus = (typeof REQUEST_STATUSES)[number];
export type CloseReason = (typeof CLOSE_REASONS)[number];

/** ISO 8601 UTC timestamp. */
export type IsoDate = string;

/** Control fields set by the persistence layer, never by the UI (03 §2). */
export interface ControlFields {
  id: string;
  version: number;
  createdAt: IsoDate;
  updatedAt: IsoDate;
  /** User id, or "system" for seed data and automatic closing. */
  updatedBy: string;
}

export interface User extends ControlFields {
  name: string;
  phone: string | null;
  email: string | null;
  isSample: boolean;
}

export interface PetContact {
  name: string;
  phone: string | null;
  email: string | null;
}

export interface Pet extends ControlFields {
  ownerId: string;
  name: string;
  species: Species;
  lifeStage: LifeStage;
  sex: Sex;
  description: string;
  zoneId: string;
  contact: PetContact;
  size: Size | null;
  vaccinated: TriState | null;
  sterilized: TriState | null;
  goodWithKids: TriState | null;
  goodWithPets: TriState | null;
  available: boolean;
}

export interface Photo extends ControlFields {
  petId: string;
  order: number;
  kind: PhotoKind;
  src: string;
  alt: string;
}

export interface AdoptionRequest extends ControlFields {
  petId: string;
  requesterId: string;
  status: RequestStatus;
  message: string | null;
  closeReason: CloseReason | null;
  resolvedAt: IsoDate | null;
  seenByOwner: boolean;
  seenByRequester: boolean;
}

export interface Favorite extends ControlFields {
  userId: string;
  petId: string;
}

/** Read-only catalog entry; no control fields (03 §4.6). */
export interface Zone {
  id: string;
  name: string;
  municipality: string;
  province: string;
  lat: number;
  lng: number;
}
