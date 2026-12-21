import { FORMATO } from '../../../shared/constants/formato.constants';
import type { RolPersona } from '../models/registro-envio.model';

export const LONGITUD_DIRECCION = 150;
export const INTERVALO_TARIFA_MS = 5000;
export const PASO = { cotizacion: 0, personas: 1, revision: 2 } as const;
export const REMITENTE: RolPersona = 'remitente';
export const ROLES_PERSONA = [REMITENTE, 'destinatario'] as const satisfies readonly RolPersona[];

export const UNIDAD = { metros: 'm', centimetros: 'cm' } as const;
export type Unidad = (typeof UNIDAD)[keyof typeof UNIDAD];

export const FORMATO_ENVIO = {
  medida: '1.0-8',
  volumen: FORMATO.volumen,
} as const;
