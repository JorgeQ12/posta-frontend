import type { Cobro, Paquete } from '../../../shared/models/detalle-envio.model';
import type { Tarifa } from '../../tarifas/models/tarifa.model';

/** Calcula el volumen en metros cúbicos y corrige residuos de precisión del producto. */
export function medirVolumen(paquete: Paquete): number {
  return Number((paquete.largo * paquete.ancho * paquete.alto).toFixed(12));
}

/** Indica si el volumen o el valor declarado superan los topes de la tarifa. */
export function excedeLimites(paquete: Paquete, tarifa: Tarifa): boolean {
  return (
    paquete.valorDeclarado > tarifa.valorMaximo || medirVolumen(paquete) > tarifa.volumenMaximo
  );
}

/** Redondea cada cargo a dos decimales antes de calcular el siguiente. */
function redondear(valor: number): number {
  return Math.round((valor + Number.EPSILON * valor) * 100) / 100;
}

/** Estima los cargos con el peso y valor declarados, incluso si aún faltan medidas. */
export function estimarCobro(paquete: Paquete, tarifa: Tarifa): Cobro | null {
  const { peso, valorDeclarado } = paquete;
  if (!(peso > 0 && valorDeclarado > 0) || excedeLimites(paquete, tarifa)) return null;

  const rango = tarifa.recargos.find((r) => valorDeclarado > r.desde && valorDeclarado <= r.hasta);
  if (!rango) return null;

  const kilosExtra = Math.max(0, peso - tarifa.kilosBase);
  const flete = redondear(tarifa.precioBase + kilosExtra * tarifa.precioKiloExtra);
  const recargo = redondear(flete * rango.tasa);
  const subtotal = redondear(flete + recargo);
  const iva = redondear(subtotal * tarifa.porcentajeIva);
  return {
    volumen: medirVolumen(paquete),
    flete,
    tasaRecargo: rango.tasa,
    recargo,
    subtotal,
    porcentajeIva: tarifa.porcentajeIva,
    iva,
    total: redondear(subtotal + iva),
  };
}

/** Detecta también los ajustes de parámetros que conservan el identificador de la tarifa. */
export function mismaTarifa(a: Tarifa, b: Tarifa): boolean {
  return (
    a.idTarifa === b.idTarifa &&
    a.precioBase === b.precioBase &&
    a.precioKiloExtra === b.precioKiloExtra &&
    a.kilosBase === b.kilosBase &&
    a.porcentajeIva === b.porcentajeIva &&
    a.valorMaximo === b.valorMaximo &&
    a.volumenMaximo === b.volumenMaximo &&
    a.recargos.length === b.recargos.length &&
    a.recargos.every((tramo, i) => {
      const otro = b.recargos[i];
      return tramo.desde === otro.desde && tramo.hasta === otro.hasta && tramo.tasa === otro.tasa;
    })
  );
}
