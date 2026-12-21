import type { Sesion } from '../models/sesion.model';

export function sesionVigente(): Sesion {
  return { usuario: 'ejemplo', expiraEnUtc: new Date(Date.now() + 60_000).toISOString() };
}
