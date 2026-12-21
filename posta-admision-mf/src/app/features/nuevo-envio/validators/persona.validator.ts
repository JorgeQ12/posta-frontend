import type { Ciudad, TipoDocumento } from '../models/admision-api.model';

/** Letras admitidas en cada parte del nombre o apellido. */
export const NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+$/;

/** Se permite puntuación en la dirección siempre que haya al menos una letra o cifra. */
export const DIRECCION = /^(?=.*[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9])[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 #.,/°º-]+$/;

/** La cédula de ciudadanía y el NIT se introducen con teclado numérico. */
export function documentoNumerico(tipo: TipoDocumento): boolean {
  return tipo === 'CC' || tipo === 'NIT';
}

/** Valida la identificación como texto, incluidos los ceros iniciales. */
export function documentoValido(tipo: TipoDocumento, documento: string): boolean {
  const patron = documentoNumerico(tipo) ? /^\d+$/ : /^[a-zA-Z0-9]+$/;
  return patron.test(documento);
}

/** Rechaza las ciudades que ya no tienen nombre en el catálogo actual. */
export function ciudadDisponible(ciudades: readonly Ciudad[], id: string): boolean {
  return ciudades.some(({ idCiudad, nombre }) => idCiudad === id && !!nombre);
}
