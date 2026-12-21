import type { Montaje } from '../models/ciclo-de-vida/modulo-microfrontend.model.js';

/** Valida la forma en ejecución. El Shell verifica el retorno de actualizar al invocarlo. */
export function esMontaje(valor: unknown): valor is Montaje {
  return (
    typeof valor === 'object' &&
    valor !== null &&
    'actualizar' in valor &&
    typeof valor.actualizar === 'function' &&
    'desmontar' in valor &&
    typeof valor.desmontar === 'function' &&
    (!('puedeSalir' in valor) || typeof valor.puedeSalir === 'function')
  );
}
