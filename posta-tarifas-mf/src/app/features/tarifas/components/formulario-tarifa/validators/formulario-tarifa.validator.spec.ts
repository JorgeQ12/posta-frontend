import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { validarPositivo, validarRangos } from './formulario-tarifa.validator';

describe('validarPositivo', () => {
  it.each([null, 0, -1, NaN, Infinity])('rechaza %s en un campo positivo', (valor) => {
    expect(validarPositivo(new FormControl(valor))).toEqual({ positivo: true });
  });

  it('admite magnitudes menores que una unidad', () => {
    expect(validarPositivo(new FormControl(0.25))).toBeNull();
  });
});

describe('validarRangos', () => {
  it.each([null, 0, 40, 39, 100, 101])('rechaza un tope %s entre 40 y 100', (hasta) => {
    expect(validarRangos(100, [{ hasta: 40 }, { hasta }, { hasta: null }])).toEqual({
      rangos: true,
    });
  });

  it('reserva al menos un peso al tramo final y deduce su tope del máximo', () => {
    expect(validarRangos(100, [{ hasta: 99 }, { hasta: null }])).toBeNull();
    expect(validarRangos(1, [{ hasta: null }])).toBeNull();
  });
});
