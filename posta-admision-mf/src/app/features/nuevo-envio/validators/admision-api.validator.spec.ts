import { describe, expect, it } from 'vitest';
import { cobro, envio, tarifa } from '../testing/admision.fixture';
import {
  esCatalogo,
  esCliente,
  esCobro,
  esCotizacion,
  esEnvio,
  esTarifa,
} from './admision-api.validator';

describe('Respuestas de Admisión', () => {
  it('admite catálogos vacíos y exige identificadores y nombres en texto', () => {
    expect(esCatalogo([])).toBe(true);
    expect(esCatalogo([{ idCiudad: '01', nombre: 'Cali' }])).toBe(true);
    expect(esCatalogo([{ idCiudad: 1, nombre: 'Cali' }])).toBe(false);
  });

  it('acepta nombres opcionales nulos pero conserva la identificación como texto', () => {
    expect(esCliente(envio.remitente)).toBe(true);
    expect(esCliente({ ...envio.remitente, documento: 123 })).toBe(false);
    expect(esCliente({ ...envio.remitente, tipoDocumento: 'otro' })).toBe(false);
    expect(esCliente({ ...envio.remitente, primerNombre: null })).toBe(false);
  });

  it('valida los tramos y diferencia la contrapropuesta de la cotización completa', () => {
    expect(esTarifa(tarifa)).toBe(true);
    expect(esTarifa({ ...tarifa, recargos: [{ desde: 0, hasta: 100, tasa: NaN }] })).toBe(false);
    expect(esCobro(cobro)).toBe(true);
    expect(esCotizacion(cobro)).toBe(false);
    expect(esCotizacion({ ...tarifa, ...cobro })).toBe(true);
    expect(esCotizacion({ ...tarifa, ...cobro, total: Infinity })).toBe(false);
  });

  it('exige una guía numérica en texto y un envío completo antes de imprimir', () => {
    expect(esEnvio(envio)).toBe(true);
    expect(esEnvio({ ...envio, numeroGuia: 123 })).toBe(false);
    expect(esEnvio({ ...envio, numeroGuia: 'A123' })).toBe(false);
    expect(esEnvio({ ...envio, fechaCreacion: '' })).toBe(false);
    expect(esEnvio({ ...envio, destinatario: null })).toBe(false);
    expect(esEnvio({ ...envio, paquete: { ...envio.paquete, alto: null } })).toBe(false);
    expect(esEnvio({ ...envio, cobro: { total: 1000 } })).toBe(false);
  });
});
