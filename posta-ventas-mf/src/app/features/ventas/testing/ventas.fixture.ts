import type { Envio, PaginaVentas, Venta } from '../models/ventas-api.model';

/** Datos sintéticos del mismo envío en el reporte y en el detalle histórico. */
export const venta: Venta = {
  numeroGuia: '9223372036854775807',
  fechaCreacion: '2026-01-02T03:00:00Z',
  origen: { ciudad: 'Bogotá', direccion: 'Punto de origen' },
  destino: { ciudad: 'Cali', direccion: 'Punto de destino' },
  peso: 2.5,
  valorDeclarado: 120000,
};

export const reporte: PaginaVentas = {
  pagina: 1,
  tamano: 6,
  totalRegistros: 1,
  ventas: [venta],
};

export const envio: Envio = {
  numeroGuia: venta.numeroGuia,
  fechaCreacion: venta.fechaCreacion,
  remitente: {
    tipoDocumento: 'CC',
    documento: '111',
    primerNombre: 'Persona',
    segundoNombre: null,
    primerApellido: 'Remitente',
    segundoApellido: null,
    telefono: '0000000000',
    direccion: venta.origen.direccion,
    nombreCiudad: venta.origen.ciudad,
  },
  destinatario: {
    tipoDocumento: 'CC',
    documento: '222',
    primerNombre: 'Persona',
    segundoNombre: null,
    primerApellido: 'Destinataria',
    segundoApellido: null,
    telefono: '0000000000',
    direccion: venta.destino.direccion,
    nombreCiudad: venta.destino.ciudad,
  },
  paquete: {
    peso: venta.peso,
    largo: 0.3,
    ancho: 0.2,
    alto: 0.1,
    valorDeclarado: venta.valorDeclarado,
  },
  cobro: {
    volumen: 0.006,
    flete: 10000,
    tasaRecargo: 0,
    recargo: 0,
    subtotal: 10000,
    porcentajeIva: 0.19,
    iva: 1900,
    total: 11900,
  },
};
