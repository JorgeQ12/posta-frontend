import type { Persona, TipoDocumento } from '../models/admision-api.model';

/** Orden de las etapas de registro y edición. */
export const PASO = {
  cotizacion: 0,
  personas: 1,
  revision: 2,
} as const;

/** El orden de los grupos fija también el recorrido de teclado. */
export const ROLES_PERSONA = ['remitente', 'destinatario'] as const;

/** Campos del borrador que se recuperan del cliente o se limpian al cambiar de documento. */
export const CAMPOS_CONTACTO = [
  'primerNombre',
  'segundoNombre',
  'primerApellido',
  'segundoApellido',
  'telefono',
  'idCiudad',
  'direccion',
] as const satisfies readonly (keyof Persona)[];

/** Opciones de identificación y texto que se presenta al operador. */
export const DOCUMENTOS = [
  { valor: 'CC', nombre: 'Cédula de ciudadanía' },
  { valor: 'CE', nombre: 'Cédula de extranjería' },
  { valor: 'NIT', nombre: 'NIT' },
  { valor: 'Pasaporte', nombre: 'Pasaporte' },
] as const satisfies readonly { valor: TipoDocumento; nombre: string }[];

/** Máximo aceptado por el registro de direcciones. */
export const LONGITUD_DIRECCION = 150;

/** Escalas seleccionables al ingresar las dimensiones. */
export const UNIDAD = {
  centimetros: 'cm',
  metros: 'm',
} as const;
