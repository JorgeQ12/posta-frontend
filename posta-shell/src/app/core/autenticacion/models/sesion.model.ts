/** Datos públicos de la cuenta. La cookie de sesión pertenece al navegador. */
export interface Sesion {
  readonly usuario: string;
  readonly expiraEnUtc: string;
}
