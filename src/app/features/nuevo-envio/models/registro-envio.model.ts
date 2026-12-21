import type { Paquete, Persona } from '../../../shared/models/detalle-envio.model';

export interface Ciudad {
  idCiudad: string;
  nombre: string;
}

interface PersonasEnvio {
  remitente: Persona;
  destinatario: Persona;
}

export type RolPersona = keyof PersonasEnvio;

export interface RegistroEnvio extends PersonasEnvio {
  paquete: Paquete;
  totalAceptado: number;
}
