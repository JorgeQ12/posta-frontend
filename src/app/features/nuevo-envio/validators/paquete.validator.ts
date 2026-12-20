import { UNIDAD } from '../constants/nuevo-envio.constants';
import type { Unidad } from '../models/registro-envio.model';

/** Comprueba que se haya escrito un decimal completo y mayor que cero. */
export function decimalValido(valor: string): boolean {
  return /^\d+(?:[.,]\d+)?$/.test(valor) && Number(valor.replace(',', '.')) > 0;
}

/** Convierte a metros una dimensión escrita con coma o punto decimal. */
export function enMetros(valor: string, unidad: Unidad): number {
  /** Convierte una dimensión en metros al formato elegido y deja vacías las medidas pendientes. */
  const medida = Number(valor.replace(',', '.'));
  return unidad === UNIDAD.centimetros ? Number((medida / 100).toFixed(10)) : medida;
}
