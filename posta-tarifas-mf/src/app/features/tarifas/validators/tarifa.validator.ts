import type { Recargo, Tarifa } from '../models/tarifa.model';

function tieneNumeros<T extends string>(dato: unknown, campos: T[]): dato is Record<T, number> {
  if (typeof dato !== 'object' || dato === null) {
    return false;
  }
  return campos.every((campo) => Number.isFinite(Reflect.get(dato, campo)));
}

function esRecargo(dato: unknown): dato is Recargo {
  return tieneNumeros(dato, ['desde', 'hasta', 'tasa']);
}

/** Valida la estructura numérica antes de aceptar una versión de la API o de otra pestaña. */
export function esTarifa(dato: unknown): dato is Tarifa {
  return (
    tieneNumeros(dato, [
      'idTarifa',
      'precioBase',
      'kilosBase',
      'precioKiloExtra',
      'volumenMaximo',
      'valorMaximo',
      'porcentajeIva',
    ]) &&
    'recargos' in dato &&
    Array.isArray(dato.recargos) &&
    dato.recargos.every(esRecargo)
  );
}
