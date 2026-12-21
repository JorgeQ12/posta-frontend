import { describe, expect, it } from 'vitest';
import { borrador } from '../testing/admision.fixture';
import { esBorrador } from './borrador.validator';

describe('esBorrador', () => {
  const { datos } = borrador;

  it('recupera las medidas parciales que aún no se pueden cotizar', () => {
    const paquete = { ...datos.paquete, largo: '1,', alto: '', valorDeclarado: null };
    expect(esBorrador({ ...borrador, ultimoTotal: null, datos: { ...datos, paquete } })).toBe(true);
  });

  it('descarta pasos y unidades desconocidos, datos incompletos o importes inválidos', () => {
    const paquete = { ...datos.paquete, unidad: 'mm' };
    expect(esBorrador({ ...borrador, datos: { ...datos, paquete } })).toBe(false);
    expect(esBorrador({ ...borrador, datos: { ...datos, remitente: null } })).toBe(false);
    expect(esBorrador({ ...borrador, paso: 3 })).toBe(false);
    expect(esBorrador({ ...borrador, ultimoTotal: NaN })).toBe(false);
  });
});
