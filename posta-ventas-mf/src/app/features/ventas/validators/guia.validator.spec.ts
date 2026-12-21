import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { esGuiaCompleta, validarGuia } from './guia.validator';

describe('Validación del filtro de Ventas', () => {
  function validar(valor: string) {
    return validarGuia(new FormControl(valor, { nonNullable: true }));
  }

  it('acepta el historial sin filtro y prefijos positivos', () => {
    expect(validar('')).toBeNull();
    expect(validar('1')).toBeNull();
    expect(validar('100')).toBeNull();
  });

  it.each(['0', '01000001', '12A', ' 123', '-123', '1.23'])('rechaza el texto "%s"', (texto) => {
    expect(validar(texto)).toEqual({ guiaInvalida: true });
  });

  it('distingue el máximo de 64 bits del siguiente consecutivo sin redondear', () => {
    expect(validar('9223372036854775807')).toBeNull();
    expect(validar('9223372036854775808')).toEqual({ max: true });
    expect(validar('10000000000000000000')).toEqual({ max: true });
  });

  it('solo permite buscar por número exacto desde la primera guía emitible', () => {
    expect(esGuiaCompleta('999999')).toBe(false);
    expect(esGuiaCompleta('1000000')).toBe(false);
    expect(esGuiaCompleta('1000001')).toBe(true);
    expect(esGuiaCompleta('10000000')).toBe(true);
  });
});
