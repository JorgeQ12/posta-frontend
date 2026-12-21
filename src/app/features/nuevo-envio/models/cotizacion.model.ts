import type { Cobro } from '../../../shared/models/detalle-envio.model';

export interface Cotizacion extends Cobro {
  idTarifa: number;
  precioBase: number;
  kilosBase: number;
  precioKiloExtra: number;
}
