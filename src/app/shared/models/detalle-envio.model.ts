import { TIPOS_DOCUMENTO } from '../constants/documentos.constants';
export type TipoDocumento = (typeof TIPOS_DOCUMENTO)[keyof typeof TIPOS_DOCUMENTO];

export interface Persona {
  tipoDocumento: TipoDocumento;
  documento: string;
  primerNombre: string;
  segundoNombre?: string;
  primerApellido: string;
  segundoApellido?: string;
  telefono: string;
  idCiudad: string;
  direccion: string;
}

export interface PersonaRegistrada extends Persona {
  nombreCiudad: string;
}

export interface Paquete {
  peso: number;
  largo: number;
  ancho: number;
  alto: number;
  valorDeclarado: number;
}

export interface Cobro {
  volumen: number;
  flete: number;
  tasaRecargo: number;
  recargo: number;
  subtotal: number;
  porcentajeIva: number;
  iva: number;
  total: number;
}

export interface Envio {
  numeroGuia: string;
  fechaCreacion: string;
  remitente: PersonaRegistrada;
  destinatario: PersonaRegistrada;
  paquete: Paquete;
  cobro: Cobro;
}
