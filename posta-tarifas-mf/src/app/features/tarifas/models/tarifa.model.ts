/** Intervalo en pesos con inicio excluido, tope incluido y tasa como fracción. */
export interface Recargo {
  readonly desde: number;
  readonly hasta: number;
  readonly tasa: number;
}

/**
 * La consulta y la actualización comparten el contrato de la API. Al guardar,
 * idTarifa identifica la versión de partida y la respuesta trae la nueva versión.
 */
export interface Tarifa {
  readonly idTarifa: number;
  readonly precioBase: number;
  readonly kilosBase: number;
  readonly precioKiloExtra: number;
  readonly volumenMaximo: number;
  readonly valorMaximo: number;
  /** Fracción entre 0 y 1. El editor la presenta en puntos porcentuales. */
  readonly porcentajeIva: number;
  readonly recargos: readonly Recargo[];
}
