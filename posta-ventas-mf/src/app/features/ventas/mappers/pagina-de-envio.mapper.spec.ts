import { describe, expect, it } from 'vitest';
import { envio, venta } from '../testing/ventas.fixture';
import { paginaDeEnvio } from './pagina-de-envio.mapper';

describe('paginaDeEnvio', () => {
  it('conserva guía, trayecto y valores originales sin incluir datos personales ni cobro', () => {
    expect(paginaDeEnvio(envio)).toStrictEqual({
      pagina: 1,
      tamano: 1,
      totalRegistros: 1,
      ventas: [venta],
    });
  });
});
