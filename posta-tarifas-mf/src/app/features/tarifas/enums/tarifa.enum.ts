/** Durante el guardado se conserva el formulario hasta recibir la nueva versión. */
export enum ModoTarifa {
  Consulta = 'consulta',
  Edicion = 'edicion',
  Guardado = 'guardado',
  Confirmacion = 'confirmacion',
}

/** Define si se puede corregir el borrador o hace falta recuperar la versión vigente. */
export enum ErrorTarifa {
  AccesoDenegado = 'acceso-denegado',
  Conflicto = 'conflicto',
  DatosInvalidos = 'datos-invalidos',
  General = 'general',
}
