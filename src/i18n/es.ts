// All user-facing text lives here (AD-10).
import type { DomainErrorCode } from '../domain/errors';
import type {
  CloseReason,
  LifeStage,
  RequestStatus,
  Sex,
  Size,
  Species,
  TriState,
} from '../domain/types';
import type { FieldErrorCode } from '../domain/validation/result';
import { LIMITS } from '../domain/validation/result';

export const es = {
  app: {
    title: 'Adopción de Mascotas',
  },
  species: { dog: 'Perro', cat: 'Gato' } satisfies Record<Species, string>,
  lifeStage: {
    puppy: 'Cachorro',
    young: 'Joven',
    adult: 'Adulto',
    senior: 'Senior',
  } satisfies Record<LifeStage, string>,
  sex: { male: 'Macho', female: 'Hembra' } satisfies Record<Sex, string>,
  size: { small: 'Pequeño', medium: 'Mediano', large: 'Grande' } satisfies Record<Size, string>,
  triState: { yes: 'Sí', no: 'No', unknown: 'No sé' } satisfies Record<TriState, string>,
  requestStatus: {
    pending: 'Pendiente',
    accepted: 'Aceptada',
    rejected: 'Rechazada',
  } satisfies Record<RequestStatus, string>,
  closeReason: {
    pet_adopted: 'Mascota ya dada en adopción',
    pet_unavailable: 'Mascota ya no disponible',
  } satisfies Record<CloseReason, string>,
  validation: {
    required: 'Este campo es obligatorio.',
    too_long: 'El texto es demasiado largo.',
    invalid_option: 'Elige una opción válida.',
    contact_required: 'Indica al menos un teléfono o un correo.',
  } satisfies Record<FieldErrorCode, string>,
  limits: {
    petName: `Máximo ${LIMITS.petName} caracteres.`,
    description: `Máximo ${LIMITS.description} caracteres.`,
    message: `Máximo ${LIMITS.message} caracteres.`,
    userName: `Máximo ${LIMITS.userName} caracteres.`,
  },
  errors: {
    validation: 'Revisa los datos ingresados.',
    not_found: 'No se encontró lo que buscas.',
    version_conflict: 'Los datos cambiaron en otra pestaña. Vuelve a intentarlo.',
    storage_full: 'No hay espacio de almacenamiento suficiente.',
    corrupt_data: 'Los datos guardados no se pueden leer.',
    rule_violation: 'Esta acción no está permitida.',
  } satisfies Record<DomainErrorCode, string>,
} as const;
