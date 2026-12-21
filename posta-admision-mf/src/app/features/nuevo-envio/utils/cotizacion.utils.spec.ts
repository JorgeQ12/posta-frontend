import { describe, expect, it } from 'vitest';
import { cobro, paquete, tarifa } from '../testing/admision.fixture';
import { estimarCobro, evaluarLimites, mismaTarifa } from './cotizacion.utils';

describe('Estimación local', () => {
  it('admite igualdad en ambos topes y señala por separado los excesos', () => {
    const topes = { ...tarifa, valorMaximo: 10000, volumenMaximo: 0.1 };
    expect(evaluarLimites(paquete, topes).excedido).toBe(false);
    expect(evaluarLimites({ ...paquete, alto: 0.5 }, topes)).toMatchObject({
      excedeVolumen: true,
      excedeValor: false,
      excedido: true,
    });
    expect(estimarCobro({ ...paquete, valorDeclarado: 10001 }, topes)).toBeNull();
  });

  it('calcula el recargo sobre el flete y el IVA sobre el subtotal', () => {
    expect(estimarCobro(paquete, tarifa)).toEqual(cobro);
    expect(estimarCobro({ ...paquete, peso: 1 }, tarifa)?.flete).toBe(tarifa.precioBase);
  });

  it('usa el tramo que incluye el tope superior y detecta cambios en una misma tarifa', () => {
    const ajustes = {
      ...tarifa,
      recargos: [
        { desde: 0, hasta: 10000, tasa: 0.1 },
        { desde: 10000, hasta: 100000, tasa: 0.2 },
      ],
    };
    expect(estimarCobro(paquete, ajustes)?.tasaRecargo).toBe(0.1);
    expect(estimarCobro({ ...paquete, valorDeclarado: 10001 }, ajustes)?.tasaRecargo).toBe(0.2);
    expect(mismaTarifa(ajustes, structuredClone(ajustes))).toBe(true);
    const tramos = [{ desde: 0, hasta: 100000, tasa: 0.2 }];
    expect(mismaTarifa(tarifa, { ...tarifa, recargos: tramos })).toBe(false);
  });
});
