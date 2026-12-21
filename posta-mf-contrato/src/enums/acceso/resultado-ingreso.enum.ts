/** Notificado y Cancelado no generan un segundo mensaje en el formulario. */
export enum ResultadoIngreso {
  Aceptado = 'aceptado',
  Credenciales = 'credenciales',
  Origen = 'origen',
  Incompleta = 'incompleta',
  Notificado = 'notificado',
  Cancelado = 'cancelado',
  Error = 'error',
}

Object.freeze(ResultadoIngreso);
