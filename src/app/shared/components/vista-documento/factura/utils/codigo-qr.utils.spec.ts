import { codigoQr } from './codigo-qr.utils';

describe('QR de la factura', () => {
  it('conserva el código al reimprimir y distingue guías e importes diferentes', () => {
    const primero = codigoQr('9007199254740992', 54085.5);
    expect(codigoQr('9007199254740992', 54085.5)).toEqual(primero);
    expect(codigoQr('9007199254740993', 54085.5).trazado).not.toEqual(primero.trazado);
    expect(codigoQr('9007199254740992', 62207.25).trazado).not.toEqual(primero.trazado);
  });
});
