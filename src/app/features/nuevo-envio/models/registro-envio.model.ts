import { ROL, UNIDAD } from '../constants/nuevo-envio.constants';
import type { Paquete, Persona } from '../../../shared/models/detalle-envio.model';

export interface Ciudad {
  idCiudad: string;
  nombre: string;
}

export type RolPersona = (typeof ROL)[keyof typeof ROL];
export type Unidad = (typeof UNIDAD)[keyof typeof UNIDAD];

export interface RegistroEnvio {
  paquete: Paquete;
  remitente: Persona;
  destinatario: Persona;
  totalAceptado: number;
}
