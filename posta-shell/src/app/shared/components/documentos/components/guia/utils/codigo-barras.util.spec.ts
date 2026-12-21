import { describe, expect, it } from 'vitest';
import { codigoDeBarras } from './codigo-barras.util';

describe('codigoDeBarras', () => {
  it('preserva ceros, márgenes y delimitadores de la guía en Code 39', () => {
    const codigo = codigoDeBarras('01');
    expect(codigo.vista).toBe('0 0 87 32');
    expect(codigo.trazado.startsWith('M12 0')).toBe(true);
    expect(codigo.trazado.match(/M/g)).toHaveLength(20);
    expect(codigo.trazado).not.toEqual(codigoDeBarras('1').trazado);
  });

  it('rechaza símbolos que el formato de Posta no admite', () => {
    expect(() => codigoDeBarras('12A')).toThrow('símbolo no admitido');
  });
});
