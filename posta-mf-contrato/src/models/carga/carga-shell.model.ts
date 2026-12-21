/** El Shell controla el único indicador global. Cada MF registra sus operaciones interactivas. */
export interface ServicioCarga {
  /** Devuelve un cierre idempotente que libera la operación al finalizar, fallar o cancelar. */
  iniciar(): () => void;
}
