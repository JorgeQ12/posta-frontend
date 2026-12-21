import type { Cobro, Paquete, Tarifa } from '../models/admision-api.model';

/** Volumen en m³ sin residuos de multiplicación al comparar con el tope. */
export function medirVolumen({ largo, ancho, alto }: Paquete): number {
  return Number((largo * ancho * alto).toFixed(12));
}

/** Se admite un valor declarado o volumen exactamente igual al máximo. */
export function evaluarLimites(paquete: Paquete, tarifa: Tarifa) {
  const volumen = medirVolumen(paquete);
  const excedeVolumen = volumen > tarifa.volumenMaximo;
  const excedeValor = paquete.valorDeclarado > tarifa.valorMaximo;
  return { volumen, excedeVolumen, excedeValor, excedido: excedeVolumen || excedeValor };
}

function redondear(importe: number): number {
  return Math.round((importe + Number.EPSILON * importe) * 100) / 100;
}

/** Estima el resumen mientras llega el precio del servidor. Cada concepto se redondea por separado. */
export function estimarCobro(paquete: Paquete, tarifa: Tarifa): Cobro | null {
  const { valorDeclarado, peso } = paquete;
  const { volumen, excedido } = evaluarLimites(paquete, tarifa);
  if (peso <= 0 || valorDeclarado <= 0 || excedido) {
    return null;
  }
  const tramo = tarifa.recargos.find(
    ({ desde, hasta }) => desde < valorDeclarado && valorDeclarado <= hasta,
  );
  if (!tramo) {
    return null;
  }
  const adicional = Math.max(0, peso - tarifa.kilosBase) * tarifa.precioKiloExtra;
  const flete = redondear(tarifa.precioBase + adicional);
  const recargo = redondear(flete * tramo.tasa);
  const subtotal = redondear(flete + recargo);
  const iva = redondear(subtotal * tarifa.porcentajeIva);
  return {
    volumen,
    flete,
    tasaRecargo: tramo.tasa,
    recargo,
    subtotal,
    porcentajeIva: tarifa.porcentajeIva,
    iva,
    total: redondear(subtotal + iva),
  };
}

/** Detecta ajustes en los parámetros y tramos aunque se mantenga el identificador. */
export function mismaTarifa(vigente: Tarifa, nueva: Tarifa): boolean {
  const claves = [
    'idTarifa',
    'precioBase',
    'kilosBase',
    'precioKiloExtra',
    'porcentajeIva',
    'valorMaximo',
    'volumenMaximo',
  ] as const;
  return (
    claves.every((clave) => vigente[clave] === nueva[clave]) &&
    vigente.recargos.length === nueva.recargos.length &&
    vigente.recargos.every(({ desde, hasta, tasa }, i) => {
      const tramo = nueva.recargos[i];
      return tramo?.desde === desde && tramo.hasta === hasta && tramo.tasa === tasa;
    })
  );
}
