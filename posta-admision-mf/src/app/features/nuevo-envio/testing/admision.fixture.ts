import { PASO } from '../constants/nuevo-envio.constants';
import type { Ciudad, Cobro, Envio, Paquete, Tarifa } from '../models/admision-api.model';
import type { BorradorEnvio } from '../models/nuevo-envio.model';

/** La misma tarifa y el mismo paquete permiten contrastar el cálculo local y el resultado oficial. */
export const tarifa: Tarifa = {
  idTarifa: 1,
  kilosBase: 2,
  precioBase: 1000,
  precioKiloExtra: 500,
  porcentajeIva: 0.19,
  valorMaximo: 100000,
  volumenMaximo: 1,
  recargos: [{ desde: 0, hasta: 100000, tasa: 0.1 }],
};

export const paquete: Paquete = {
  peso: 3,
  largo: 0.5,
  ancho: 0.5,
  alto: 0.4,
  valorDeclarado: 10000,
};

export const cobro: Cobro = {
  volumen: 0.1,
  flete: 1500,
  tasaRecargo: 0.1,
  recargo: 150,
  subtotal: 1650,
  porcentajeIva: 0.19,
  iva: 313.5,
  total: 1963.5,
};

const remitente = {
  tipoDocumento: 'CC',
  documento: '000123',
  primerNombre: 'Luis',
  segundoNombre: '',
  primerApellido: 'López',
  segundoApellido: '',
  telefono: '3000000000',
  direccion: 'Calle 10',
  idCiudad: '01',
} as const;

const destinatario = { ...remitente, documento: '000456', primerNombre: 'Ana', idCiudad: '02' };

export const ciudades: Ciudad[] = [
  { idCiudad: '01', nombre: 'Cali' },
  { idCiudad: '02', nombre: 'Bogotá' },
];

export const borrador: BorradorEnvio = {
  paso: PASO.revision,
  editando: false,
  ultimoTotal: cobro.total,
  datos: {
    remitente,
    destinatario,
    paquete: {
      peso: '3',
      largo: '50',
      ancho: '50',
      alto: '40',
      unidad: 'cm',
      valorDeclarado: 10000,
    },
  },
};

export const envio: Envio = {
  numeroGuia: '000123456789012345678',
  fechaCreacion: '2026-01-20T15:30:00Z',
  remitente: { ...remitente, nombreCiudad: 'Cali', segundoNombre: null },
  destinatario: { ...destinatario, nombreCiudad: 'Bogotá' },
  cobro,
  paquete,
};
