/** Conserva el borrador de Admisión hasta que cambie la identidad o se recargue la página. */
export interface EstadoVisita {
  /** Datos planos aislados por aplicación y por sesión, solo en memoria. */
  leer(): unknown;
  /** Un valor nulo descarta la copia del borrador. */
  guardar(valor: unknown): void;
}
