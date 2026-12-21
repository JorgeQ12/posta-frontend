import { FORMATO } from '../../../shared/constants/formato.constants';
import { UNIDAD, type Unidad } from '../constants/nuevo-envio.constants';

/** Comprueba que se haya escrito un decimal completo y mayor que cero. */
export function decimalValido(valor: string): boolean {
  return /^\d+(?:[.,]\d+)?$/.test(valor) && Number(valor.replace(',', '.')) > 0;
}

/** Convierte a metros una dimensión escrita con coma o punto decimal. */
export function enMetros(valor: string, unidad: Unidad): number {
  if (!decimalValido(valor)) return 0;
  const medida = Number(valor.replace(',', '.'));
  return unidad === UNIDAD.centimetros
    ? Number((medida / FORMATO.centimetrosPorMetro).toFixed(10))
    : medida;
}
