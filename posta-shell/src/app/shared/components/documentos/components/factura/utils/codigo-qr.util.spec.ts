import { describe, expect, it } from 'vitest';
import { codigoQr } from './codigo-qr.util';

describe('codigoQr', () => {
  it('reserva un margen de cuatro módulos en las cuatro caras', () => {
    const qr = codigoQr('001', 1190);
    const [x, y, ancho, alto] = qr.vista.split(' ').map(Number);
    expect([x, y]).toEqual([-4, -4]);
    expect(ancho).toBe(alto);
    const modulos = [...qr.trazado.matchAll(/M(\d+) (\d+)h1v1h-1z/g)];
    for (const eje of [1, 2]) {
      const posiciones = modulos.map((grupo) => Number(grupo[eje]));
      expect(Math.min(...posiciones)).toBe(0);
      expect(Math.max(...posiciones)).toBe(ancho! - 9);
    }
  });

  it('diferencia la guía y el total hasta los centavos', () => {
    const original = codigoQr('001', 1190);
    expect(codigoQr('001', 1190)).toEqual(original);
    expect(codigoQr('002', 1190)).not.toEqual(original);
    expect(codigoQr('001', 1190.01)).not.toEqual(original);
  });
});
