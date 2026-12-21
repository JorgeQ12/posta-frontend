import { PERMISOS, ROLES } from '../constants/permisos.constants';

export type Permiso = (typeof PERMISOS)[keyof typeof PERMISOS];

export interface Sesion {
  usuario: string;
  rol?: (typeof ROLES)[keyof typeof ROLES];
  permisos?: Permiso[];
  expiraEnUtc: string;
}

/** Indica que Seguridad no devolvió un usuario con una sesión vigente. */
export class SesionIncompletaError extends Error {
  override readonly name = 'SesionIncompletaError';
}
