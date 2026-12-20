import { codigoQr } from './codigo-qr.utils';

describe('QR de la factura', () => {
  it('conserva el código al reimprimir y distingue guías e importes diferentes', () => {
    const primero = codigoQr(1000001, 54085.5);
    expect(codigoQr(1000001, 54085.5)).toEqual(primero);
    expect(codigoQr(1000002, 54085.5).trazado).not.toEqual(primero.trazado);
    expect(codigoQr(1000001, 62207.25).trazado).not.toEqual(primero.trazado);
  });
});
