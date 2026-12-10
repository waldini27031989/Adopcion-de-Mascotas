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
import { PHOTO_LIMITS, type PhotoRejection } from '../domain/validation/photo';
import { LIMITS } from '../domain/validation/result';

export const es = {
  app: {
    title: 'Adopción de Mascotas',
    brand: 'Hogar Peludo',
    tagline: 'Encuentra a quien te está esperando.',
    loading: 'Cargando…',
  },
  nav: {
    skipToContent: 'Saltar al contenido',
    connectedAs: 'Conectado como',
    signOut: 'Cerrar sesión',
    explore: 'Explorar',
  },
  explore: {
    title: 'Explorar',
    soon: 'Aquí aparecerán las mascotas disponibles.',
  },
  auth: {
    heading: 'Entra como…',
    petCount: (count: number) => (count === 1 ? '1 mascota' : `${count} mascotas`),
    noPets: 'Sin mascotas publicadas',
    noUsers: 'Todavía no hay usuarios. Regístrate para empezar.',
    or: 'o',
    register: 'Registrarme',
    noPassword: 'Es una demostración: no hay contraseña.',
    sessionMissing: 'Tu usuario ya no existe. Elige otro para continuar.',
    dismiss: 'Cerrar aviso',
    registerTitle: 'Crea tu usuario',
    registerHint: 'Indica al menos un teléfono o un correo.',
    submit: 'Crear usuario y entrar',
    cancel: 'Cancelar',
    enterAs: (name: string) => `Entrar como ${name}`,
    fields: { name: 'Nombre', phone: 'Teléfono', email: 'Correo' },
    errorSummary: 'Revisa los campos marcados.',
    errors: {
      name: { required: 'Escribe tu nombre.', too_long: 'El nombre admite hasta 80 caracteres.' },
      phone: { invalid_format: 'Revisa el teléfono: solo números, de 7 a 15 dígitos.' },
      email: { invalid_format: 'Revisa el correo: debe verse como nombre@dominio.com.' },
      contact: {
        contact_required: 'Indica un teléfono o un correo.',
        contact_taken: 'Ese contacto ya está registrado. Elígelo de la lista.',
      },
    },
  },
  startup: {
    corruptTitle: 'No pudimos leer los datos guardados',
    corruptText:
      'Los datos de este navegador están dañados. La opción para restaurar los datos de demostración llegará pronto; mientras tanto puedes borrar los datos del sitio desde el navegador.',
    retry: 'Reintentar',
    unexpectedTitle: 'Algo salió mal',
    unexpectedText: 'Ocurrió un error inesperado. Intenta de nuevo.',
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
    invalid_format: 'El formato no es válido.',
    contact_taken: 'Ese contacto ya está registrado.',
  } satisfies Record<FieldErrorCode, string>,
  limits: {
    petName: `Máximo ${LIMITS.petName} caracteres.`,
    description: `Máximo ${LIMITS.description} caracteres.`,
    message: `Máximo ${LIMITS.message} caracteres.`,
    userName: `Máximo ${LIMITS.userName} caracteres.`,
  },
  petStatus: { available: 'Disponible', unavailable: 'No disponible' },
  ui: {
    like: 'Me gusta',
    unlike: 'Quitar me gusta',
    pass: 'Pasar',
    dismiss: 'Cerrar',
    noticeCount: (count: number) => (count === 1 ? '1 aviso nuevo' : `${count} avisos nuevos`),
    petSummary: (species: string, stage: string, sex: string) => `${species} · ${stage} · ${sex}`,
    petPhotoMissing: 'Sin foto',
  },
  photos: {
    label: 'Fotos',
    add: 'Añadir fotos',
    hint: `JPG, PNG o WebP, hasta ${PHOTO_LIMITS.maxBytes / (1024 * 1024)} MB cada una. Se reducen para ocupar poco espacio.`,
    cover: 'Portada',
    processing: 'Procesando…',
    thumbnailAlt: (position: number) => `Foto ${position}`,
    moveEarlier: (position: number) => `Mover la foto ${position} antes`,
    moveLater: (position: number) => `Mover la foto ${position} después`,
    remove: (position: number) => `Quitar la foto ${position}`,
    rejected: {
      unsupported_format: (name: string) => `«${name}»: formato no admitido. Usa JPG, PNG o WebP.`,
      too_large: (name: string) => `«${name}»: pesa más de ${PHOTO_LIMITS.maxBytes / (1024 * 1024)} MB.`,
      unreadable: (name: string) => `«${name}»: no se pudo leer la imagen.`,
    } satisfies Record<PhotoRejection, (name: string) => string>,
    dismissErrors: 'Cerrar aviso de fotos',
    lowSpace: 'Queda poco espacio para fotos.',
    storageFull:
      'No hay espacio para guardar estas fotos. Quita algunas fotos o libera espacio del navegador e inténtalo de nuevo.',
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
