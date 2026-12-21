import type { FormControl, FormGroup } from '@angular/forms';
import type { PASO, ROLES_PERSONA, UNIDAD } from '../constants/nuevo-envio.constants';
import type { Persona } from './admision-api.model';

/** Índice de la etapa que se conserva al cambiar de módulo. */
export type PasoEnvio = (typeof PASO)[keyof typeof PASO];

/** Identifica el grupo de datos que se edita o se intercambia con el otro. */
export type RolPersona = (typeof ROLES_PERSONA)[number];

/** Unidades admitidas durante la captura de las dimensiones. */
export type Unidad = (typeof UNIDAD)[keyof typeof UNIDAD];

type PersonaCapturada = { [Campo in keyof Persona]-?: NonNullable<Persona[Campo]> };

/** Valores serializables del formulario antes de convertir medidas y quitar opcionales. */
export interface BorradorEnvio {
  readonly paso: PasoEnvio;
  readonly editando: boolean;
  readonly datos: {
    readonly remitente: PersonaCapturada;
    readonly destinatario: PersonaCapturada;
    readonly paquete: {
      readonly peso: string;
      readonly largo: string;
      readonly ancho: string;
      readonly alto: string;
      readonly unidad: Unidad;
      readonly valorDeclarado: number | null;
    };
  };
  readonly ultimoTotal: number | null;
}

type Grupo<T> = FormGroup<{ [Campo in keyof T]: FormControl<T[Campo]> }>;

/** Cada persona mantiene sus propios controles, incluidos los opcionales vacíos. */
export type FormularioPersona = Grupo<PersonaCapturada>;

/** Medidas en texto y valor en pesos antes de normalizar el paquete para la API. */
export type FormularioPaquete = Grupo<BorradorEnvio['datos']['paquete']>;

/** Aviso junto al total cuando el servidor exige revisar el paquete. */
export interface ErrorPrecio {
  readonly detalle?: string;
  readonly fueraDeLimites?: boolean;
}

/** Permite presentar restricciones de venta por separado de los errores de validación. */
export interface ErrorVenta {
  readonly rechazada?: boolean;
  readonly detalle?: string;
}
