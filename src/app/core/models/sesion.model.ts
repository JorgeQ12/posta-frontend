export interface Credenciales {
  usuario: string;
  clave: string;
}

export interface Sesion {
  usuario: string;
  expiraEnUtc: string;
}

/** Indica que Seguridad no devolvió un usuario con una sesión vigente. */
export class SesionIncompletaError extends Error {
  override readonly name = 'SesionIncompletaError';
}
