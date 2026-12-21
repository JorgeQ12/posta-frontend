/** Datos de navegación de la instancia, sin identidad ni credenciales. */
export interface ContextoShell {
  readonly mf: { readonly id: string };
  readonly rutaBase: string;
  readonly rutaActual: string;
}
