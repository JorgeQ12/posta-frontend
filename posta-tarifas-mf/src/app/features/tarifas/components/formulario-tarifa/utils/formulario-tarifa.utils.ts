import { FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import type { Recargo, Tarifa } from '../../../models/tarifa.model';
import { validarPositivo, validarRangos } from '../validators/formulario-tarifa.validator';

/** Desplaza la coma sin introducir cifras al convertir entre fracción y porcentaje. */
function cambiarEscala(valor: number, decimales: 2 | -2): number {
  const [cifras, exponente = '0'] = String(valor).split('e');
  return Number(`${cifras}e${Number(exponente) + decimales}`);
}

function crearPositivo(inicial: number) {
  return new FormControl(inicial, {
    nonNullable: true,
    validators: [Validators.required, validarPositivo],
  });
}

function crearPorcentaje(puntos: number) {
  return new FormControl(puntos, {
    nonNullable: true,
    validators: [Validators.required, Validators.min(0), Validators.max(100)],
  });
}

/** El límite inferior se deduce del tramo anterior y la tasa se edita en puntos porcentuales. */
export function crearTramo(hasta: number | null, puntos: number) {
  return new FormGroup({
    hasta: new FormControl(hasta),
    tasa: crearPorcentaje(puntos),
  });
}

/** La edición necesita un tramo final incluso si la tarifa consultada no contiene recargos. */
export function crearFormularioTarifa(tarifa: Tarifa, editar: boolean) {
  const maximo = crearPositivo(tarifa.valorMaximo);
  const filas = tarifa.recargos.map(({ hasta, tasa }) => crearTramo(hasta, cambiarEscala(tasa, 2)));
  if (editar && filas.length === 0) {
    filas.push(crearTramo(null, 0));
  }
  const recargos = new FormArray(filas);

  return new FormGroup(
    {
      precioBase: crearPositivo(tarifa.precioBase),
      kilosBase: crearPositivo(tarifa.kilosBase),
      precioKiloExtra: new FormControl(tarifa.precioKiloExtra, {
        nonNullable: true,
        validators: [Validators.required, Validators.min(0)],
      }),
      porcentajeIva: crearPorcentaje(cambiarEscala(tarifa.porcentajeIva, 2)),
      volumenMaximo: crearPositivo(tarifa.volumenMaximo),
      valorMaximo: maximo,
      recargos,
    },
    {
      validators: () => validarRangos(maximo.value, recargos.getRawValue()),
    },
  );
}

/** Convierte el borrador validado en intervalos contiguos, con el inicio excluido que espera la API. */
export function prepararTarifa(
  formulario: ReturnType<typeof crearFormularioTarifa>,
  idTarifa: number,
): Tarifa {
  const { recargos, porcentajeIva, ...campos } = formulario.getRawValue();
  let inicio = 0;
  const intervalos = recargos.map(({ hasta, tasa }, indice): Recargo => {
    const desde = inicio;
    inicio = indice === recargos.length - 1 ? campos.valorMaximo : (hasta ?? 0);
    return { desde, hasta: inicio, tasa: cambiarEscala(tasa, -2) };
  });
  return {
    ...campos,
    idTarifa,
    porcentajeIva: cambiarEscala(porcentajeIva, -2),
    recargos: intervalos,
  };
}
