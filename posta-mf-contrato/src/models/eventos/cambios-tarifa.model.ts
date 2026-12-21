/** El Shell transporta el aviso entre pestañas. Cada consumidor valida el dato de negocio. */
export interface ServicioCambiosTarifa {
  /** Devuelve la función que deja de escuchar los cambios de esta visita. */
  suscribir(recibir: (dato: unknown) => void): () => void;
  /** Solo Tarifas puede anunciar un cambio después de guardar la respuesta validada. */
  publicar?(dato: unknown): void;
}
