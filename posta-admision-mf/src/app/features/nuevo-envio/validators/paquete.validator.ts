import { type ValidatorFn, Validators } from '@angular/forms';
import { FORMATO } from '../../../shared/constants/formato.constants';
import { UNIDAD } from '../constants/nuevo-envio.constants';
import type { Paquete } from '../models/admision-api.model';
import type { BorradorEnvio } from '../models/nuevo-envio.model';

function medir(texto: string): number {
  return /^\d+(?:[.,]\d+)?$/.test(texto) ? Number(texto.replace(',', '.')) : 0;
}

/** Exige medidas completas y positivas, tanto con punto como con coma decimal. */
export const medidaPositiva: ValidatorFn = (control) =>
  Validators.required(control) ?? (medir(control.value) > 0 ? null : { medida: true });

/** El registro requiere pesos enteros y representables sin pérdida de precisión. */
export const pesosEnteros: ValidatorFn = (control) =>
  Number.isSafeInteger(control.value) ? null : { entero: true };

/** Normaliza los lados a metros y preserva los campos incompletos en el formulario. */
export function leerPaquete(datos: BorradorEnvio['datos']['paquete']): Paquete {
  const metros = (texto: string) =>
    datos.unidad === UNIDAD.metros
      ? medir(texto)
      : Number((medir(texto) / FORMATO.centimetrosPorMetro).toFixed(10));

  return {
    peso: medir(datos.peso),
    valorDeclarado: datos.valorDeclarado ?? 0,
    largo: metros(datos.largo),
    ancho: metros(datos.ancho),
    alto: metros(datos.alto),
  };
}
