import { PERMISOS, ROLES } from '../constants/permisos.constants';

export type Permiso = (typeof PERMISOS)[keyof typeof PERMISOS];

export interface Sesion {
  usuario: string;
  rol: (typeof ROLES)[keyof typeof ROLES];
  permisos: Permiso[];
  expiraEnUtc: string;
}
