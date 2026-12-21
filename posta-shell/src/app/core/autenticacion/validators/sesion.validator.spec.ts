import { describe, expect, it } from 'vitest';
import { sesionVigente } from '../testing/sesion.fixture';
import { esSesionVigente } from './sesion.validator';

describe('esSesionVigente', () => {
  it('acepta una identidad con usuario y fecha futura', () => {
    expect(esSesionVigente(sesionVigente())).toBe(true);
  });

  it('descarta identidades incompletas, fechas inválidas y sesiones vencidas', () => {
    const cuenta = sesionVigente();
    for (const dato of [
      null,
      {},
      { ...cuenta, usuario: '  ' },
      { ...cuenta, expiraEnUtc: 'sin fecha' },
      { ...cuenta, expiraEnUtc: new Date(0).toISOString() },
    ]) {
      expect(esSesionVigente(dato)).toBe(false);
    }
  });
});
