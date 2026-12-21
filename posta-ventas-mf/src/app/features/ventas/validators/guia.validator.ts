import type { AbstractControl, ValidationErrors } from '@angular/forms';
import { CONSULTA_VENTAS } from '../constants/consulta-ventas.constants';

/** Compara dígitos sin ceros iniciales. El consecutivo puede superar Number.MAX_SAFE_INTEGER. */
function comparar(a: string, b: string): number {
  return a.length - b.length || a.localeCompare(b);
}

/** Permite el historial sin filtro. Los prefijos deben ser decimales positivos dentro del rango. */
export function validarGuia(control: AbstractControl<string>): ValidationErrors | null {
  const guia = control.value;
  if (!guia) {
    return null;
  }
  if (!/^[1-9][0-9]*$/.test(guia)) {
    return { guiaInvalida: true };
  }
  return comparar(guia, CONSULTA_VENTAS.guiaMaxima) > 0 ? { max: true } : null;
}

/** Tras validar el texto, Enter solo pide el detalle si la guía podría haberse emitido. */
export function esGuiaCompleta(guia: string): boolean {
  return comparar(guia, CONSULTA_VENTAS.guiaInicial) >= 0;
}
