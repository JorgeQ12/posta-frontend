import type { Paquete } from '../../../shared/models/detalle-envio.model';
import type { Tarifa } from '../../tarifas/models/tarifa.model';
import { estimarCobro, excedeLimites, medirVolumen, mismaTarifa } from './cotizacion.utils';

const tarifa: Tarifa = {
  idTarifa: 1,
  precioBase: 45000,
  kilosBase: 5,
  precioKiloExtra: 2000,
  porcentajeIva: 0.19,
  volumenMaximo: 1.2,
  valorMaximo: 1500000,
  recargos: [
    { desde: 0, hasta: 100000, tasa: 0.01 },
    { desde: 100000, hasta: 500000, tasa: 0.015 },
    { desde: 500000, hasta: 750000, tasa: 0.025 },
    { desde: 750000, hasta: 1000000, tasa: 0.03 },
    { desde: 1000000, hasta: 1500000, tasa: 0.04 },
  ],
};
const paquete: Paquete = { peso: 4, valorDeclarado: 80000, largo: 0.4, ancho: 0.3, alto: 0.2 };

describe('Cotización del envío', () => {
  it.each([
    [4, 80000, 0.4, 0.3, 0.2, 0.024, 45000, 450, 8635.5, 54085.5],
    [8, 600000, 0.5, 0.5, 0.4, 0.1, 51000, 1275, 9932.25, 62207.25],
    [15, 1200000, 1, 1, 1, 1, 65000, 2600, 12844, 80444],
  ])(
    'calcula los cargos para %d kg y %d pesos',
    (peso, valorDeclarado, largo, ancho, alto, volumen, flete, recargo, iva, total) => {
      expect(estimarCobro({ peso, valorDeclarado, largo, ancho, alto }, tarifa)).toMatchObject({
        flete,
        recargo,
        subtotal: flete + recargo,
        iva,
        total,
        volumen,
      });
    },
  );

  it('incluye el límite superior de cada rango y respeta los kilos fraccionarios', () => {
    expect(estimarCobro({ ...paquete, peso: 5 }, tarifa)?.flete).toBe(45000);
    const limite = estimarCobro({ ...paquete, peso: 5.5, valorDeclarado: 100000 }, tarifa);
    expect(limite).toMatchObject({ flete: 46000, tasaRecargo: 0.01 });
    expect(estimarCobro({ ...paquete, valorDeclarado: 100001 }, tarifa)?.tasaRecargo).toBe(0.015);
  });

  it('permite cotizar sin medidas y usa la tarifa recibida del servidor', () => {
    expect(estimarCobro({ ...paquete, alto: 0 }, { ...tarifa, precioBase: 50000 })).toMatchObject({
      volumen: 0,
      total: 60095,
    });
    expect(estimarCobro({ ...paquete, peso: 0 }, tarifa)).toBeNull();
  });

  it('admite ambos límites exactos y bloquea cada exceso por separado', () => {
    const tope = { ...paquete, largo: 1.2, ancho: 1, alto: 1, valorDeclarado: 1500000 };
    expect(medirVolumen(tope)).toBe(1.2);
    expect(excedeLimites(tope, tarifa)).toBe(false);
    expect(estimarCobro({ ...tope, ancho: 1.000001 }, tarifa)).toBeNull();
    expect(estimarCobro({ ...tope, largo: 1.21 }, tarifa)).toBeNull();
    expect(estimarCobro({ ...tope, largo: 1.5, alto: 0.9 }, tarifa)).toBeNull();
    expect(estimarCobro({ ...tope, valorDeclarado: 1500001 }, tarifa)).toBeNull();
  });

  it('detecta cambios de recargo y límites aunque se conserve el identificador', () => {
    const actualizada = structuredClone(tarifa);
    expect(mismaTarifa(tarifa, actualizada)).toBe(true);
    expect(mismaTarifa(tarifa, { ...actualizada, volumenMaximo: 1 })).toBe(false);
    expect(mismaTarifa(tarifa, { ...actualizada, valorMaximo: 1250000 })).toBe(false);
    expect(mismaTarifa(tarifa, { ...actualizada, porcentajeIva: 0.2 })).toBe(false);
    const recargos = tarifa.recargos.map((rango) => ({ ...rango }));
    recargos[0].tasa = 0.02;
    expect(mismaTarifa(tarifa, { ...actualizada, recargos })).toBe(false);
    expect(estimarCobro(paquete, { ...actualizada, recargos })?.recargo).toBe(900);
  });
});
