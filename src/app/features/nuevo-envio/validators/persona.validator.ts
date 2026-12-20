import { TIPOS_DOCUMENTO } from '../../../shared/constants/documentos.constants';
import type { TipoDocumento } from '../../../shared/models/detalle-envio.model';

export const nombreValido = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+$/;
export const direccionValida =
  /^(?=.*[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9])[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 #.,/°º-]+$/;

/** Indica si el tipo de documento admite únicamente dígitos. */
export function documentoNumerico(tipo: TipoDocumento): boolean {
  return tipo === TIPOS_DOCUMENTO.cc || tipo === TIPOS_DOCUMENTO.nit;
}

/** Comprueba el formato del documento sin eliminar los ceros iniciales. */
export function documentoValido(tipo: TipoDocumento, numero: string): boolean {
  return documentoNumerico(tipo) ? /^\d+$/.test(numero) : /^[a-zA-Z0-9]+$/.test(numero);
}
