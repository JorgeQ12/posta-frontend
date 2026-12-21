export interface Tarifa {
  idTarifa: number;
  precioBase: number;
  kilosBase: number;
  precioKiloExtra: number;
  volumenMaximo: number;
  valorMaximo: number;
  porcentajeIva: number;
  recargos: { desde: number; hasta: number; tasa: number }[];
}
