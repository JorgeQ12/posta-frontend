import { CAMPOS_CONTACTO, DOCUMENTOS } from '../constants/nuevo-envio.constants';
import type {
  Ciudad,
  Cobro,
  Cotizacion,
  Envio,
  PersonaRegistrada,
  Tarifa,
} from '../models/admision-api.model';

/** Permite leer campos del JSON recibido por la API o recuperado del borrador. */
export function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function tieneNumeros(valor: unknown, campos: readonly string[]): valor is Record<string, unknown> {
  return esObjeto(valor) && campos.every((campo) => Number.isFinite(valor[campo]));
}

/** Un catálogo vacío es una respuesta válida y conserva el borrador. */
export function esCatalogo(valor: unknown): valor is readonly Ciudad[] {
  return (
    Array.isArray(valor) &&
    valor.every(
      (ciudad: unknown) =>
        esObjeto(ciudad) &&
        typeof ciudad['idCiudad'] === 'string' &&
        typeof ciudad['nombre'] === 'string',
    )
  );
}

/** El borrador y el historial conservan el documento como texto, incluidos los ceros iniciales. */
export function tieneIdentificacion(valor: unknown): valor is Record<string, unknown> {
  return (
    esObjeto(valor) &&
    DOCUMENTOS.some((tipo) => tipo.valor === valor['tipoDocumento']) &&
    typeof valor['documento'] === 'string'
  );
}

/** Los segundos nombres y apellidos pueden venir nulos desde el historial del cliente. */
export function esCliente(valor: unknown): valor is PersonaRegistrada {
  return (
    tieneIdentificacion(valor) &&
    typeof valor['nombreCiudad'] === 'string' &&
    CAMPOS_CONTACTO.every((campo) => {
      const opcional = campo === 'segundoNombre' || campo === 'segundoApellido';
      return typeof valor[campo] === 'string' || (opcional && valor[campo] == null);
    })
  );
}

function tieneBaseTarifa(valor: unknown): valor is Record<string, unknown> {
  return (
    tieneNumeros(valor, ['precioBase', 'kilosBase', 'precioKiloExtra']) &&
    Number.isInteger(valor['idTarifa'])
  );
}

/** La tarifa de otra pestaña y la de la API deben tener los mismos topes y tramos numéricos. */
export function esTarifa(valor: unknown): valor is Tarifa {
  return (
    tieneBaseTarifa(valor) &&
    tieneNumeros(valor, ['porcentajeIva', 'valorMaximo', 'volumenMaximo']) &&
    Array.isArray(valor['recargos']) &&
    valor['recargos'].every((tramo: unknown) => tieneNumeros(tramo, ['desde', 'hasta', 'tasa']))
  );
}

/** Una venta simultánea también produce un 409, pero carece de un nuevo cobro que aceptar. */
export function esCobro(valor: unknown): valor is Cobro {
  return tieneNumeros(valor, [
    'volumen',
    'flete',
    'tasaRecargo',
    'recargo',
    'subtotal',
    'porcentajeIva',
    'iva',
    'total',
  ]);
}

/** La cotización ordinaria incluye los datos de la tarifa con que se calculó. */
export function esCotizacion(valor: unknown): valor is Cotizacion {
  return tieneBaseTarifa(valor) && esCobro(valor);
}

/** Comprueba la guía y los datos necesarios para imprimir antes de descartar el borrador. */
export function esEnvio(valor: unknown): valor is Envio {
  return (
    esObjeto(valor) &&
    typeof valor['numeroGuia'] === 'string' &&
    /^\d+$/.test(valor['numeroGuia']) &&
    typeof valor['fechaCreacion'] === 'string' &&
    Number.isFinite(Date.parse(valor['fechaCreacion'])) &&
    esCliente(valor['remitente']) &&
    esCliente(valor['destinatario']) &&
    tieneNumeros(valor['paquete'], ['peso', 'largo', 'ancho', 'alto', 'valorDeclarado']) &&
    esCobro(valor['cobro'])
  );
}
