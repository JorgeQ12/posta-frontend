import type { Sesion } from '../models/sesion.model';

/** Descarta respuestas incompletas y sesiones vencidas antes de habilitar el portal. */
export function esSesionVigente(dato: unknown): dato is Sesion {
  return (
    typeof dato === 'object' &&
    dato !== null &&
    'usuario' in dato &&
    typeof dato.usuario === 'string' &&
    !!dato.usuario.trim() &&
    'expiraEnUtc' in dato &&
    typeof dato.expiraEnUtc === 'string' &&
    Date.parse(dato.expiraEnUtc) > Date.now()
  );
}
