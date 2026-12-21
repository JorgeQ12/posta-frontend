/** Determina qué campos de contacto y opciones puede usar el operador. */
export enum EstadoCliente {
  Pendiente = 'pendiente',
  DocumentoCorto = 'documento-corto',
  Encontrado = 'encontrado',
  Borrador = 'borrador',
  Editando = 'editando',
  Nuevo = 'nuevo',
  Error = 'error',
}
