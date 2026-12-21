import { describe, expect, it } from 'vitest';
import { TARIFA_VIGENTE } from '../testing/tarifa.fixture';
import { esTarifa } from './tarifa.validator';

describe('esTarifa', () => {
  it('acepta respuestas completas con o sin recargos', () => {
    expect(esTarifa(TARIFA_VIGENTE)).toBe(true);
    expect(esTarifa({ ...TARIFA_VIGENTE, recargos: [] })).toBe(true);
  });

  it.each([
    { idTarifa: '7' },
    { precioBase: Infinity },
    { porcentajeIva: NaN },
    { recargos: null },
    { recargos: [null] },
    { recargos: [{ desde: 0, hasta: 100 }] },
    { recargos: [...TARIFA_VIGENTE.recargos, { desde: 10, hasta: 20, tasa: NaN }] },
  ])('descarta la versión completa si recibe %o', (cambio) => {
    expect(esTarifa({ ...TARIFA_VIGENTE, ...cambio })).toBe(false);
  });
});
