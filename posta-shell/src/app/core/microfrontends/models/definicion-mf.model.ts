/** Identidad federada y ruta pública de una aplicación autorizada por el catálogo. */
export interface DefinicionMf {
  readonly id: string;
  readonly titulo: string;
  readonly rutaBase: string;
  readonly remoteEntry: string;
}
