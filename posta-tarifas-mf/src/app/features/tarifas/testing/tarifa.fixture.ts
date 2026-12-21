import type { Tarifa } from '../models/tarifa.model';

/** Dos tramos y tasas fraccionarias para las consultas, la edición y la conversión de unidades. */
export const TARIFA_VIGENTE: Tarifa = {
  idTarifa: 7,
  precioBase: 8500,
  kilosBase: 2,
  precioKiloExtra: 1200,
  volumenMaximo: 1.5,
  valorMaximo: 100000,
  porcentajeIva: 0.19,
  recargos: [
    { desde: 0, hasta: 40000, tasa: 0.0115 },
    { desde: 40000, hasta: 100000, tasa: 0.025 },
  ],
};
