import type { AbstractControl, ValidationErrors } from '@angular/forms';

/** El precio base, las magnitudes y el valor máximo excluyen el cero. */
export function validarPositivo({
  value,
}: AbstractControl<number | null>): ValidationErrors | null {
  return value !== null && Number.isFinite(value) && value > 0 ? null : { positivo: true };
}

/** Los topes editables deben crecer y dejar espacio para el último tramo, que termina en el máximo. */
export function validarRangos(
  maximo: number,
  tramos: readonly { hasta: number | null }[],
): ValidationErrors | null {
  let anterior = 0;
  for (let i = 0; i < tramos.length - 1; i++) {
    const limite = tramos[i].hasta;
    if (limite === null || limite <= anterior || limite >= maximo) {
      return { rangos: true };
    }
    anterior = limite;
  }
  return null;
}
