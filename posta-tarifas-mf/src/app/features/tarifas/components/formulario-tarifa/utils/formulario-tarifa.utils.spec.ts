import { describe, expect, it } from 'vitest';
import { TARIFA_VIGENTE } from '../../../testing/tarifa.fixture';
import { crearFormularioTarifa, prepararTarifa } from './formulario-tarifa.utils';

describe('conversión del formulario de tarifa', () => {
  it('convierte fracciones en puntos porcentuales y recupera la versión sin redondearla', () => {
    const formulario = crearFormularioTarifa(TARIFA_VIGENTE, true);
    const { porcentajeIva, recargos } = formulario.getRawValue();
    expect(porcentajeIva).toBe(19);
    expect(recargos.map(({ tasa }) => tasa)).toEqual([1.15, 2.5]);
    expect(prepararTarifa(formulario, TARIFA_VIGENTE.idTarifa)).toEqual(TARIFA_VIGENTE);
  });

  it('reconstruye límites contiguos al cambiar el tope intermedio y el máximo', () => {
    const formulario = crearFormularioTarifa(TARIFA_VIGENTE, true);
    formulario.controls.recargos.at(0).patchValue({ hasta: 50000, tasa: 3.75 });
    formulario.controls.valorMaximo.setValue(80000);

    expect(prepararTarifa(formulario, TARIFA_VIGENTE.idTarifa).recargos).toEqual([
      { desde: 0, hasta: 50000, tasa: 0.0375 },
      { desde: 50000, hasta: 80000, tasa: 0.025 },
    ]);
  });

  it('solo crea un tramo sin recargo al comenzar a editar una lista vacía', () => {
    const tarifa = { ...TARIFA_VIGENTE, recargos: [] };
    expect(crearFormularioTarifa(tarifa, false).controls.recargos.length).toBe(0);
    const formulario = crearFormularioTarifa(tarifa, true);
    expect(prepararTarifa(formulario, tarifa.idTarifa).recargos).toEqual([
      { desde: 0, hasta: tarifa.valorMaximo, tasa: 0 },
    ]);
  });

  it('admite el kilo extra gratis y limita tanto el IVA como cada recargo a 0–100', () => {
    const formulario = crearFormularioTarifa(TARIFA_VIGENTE, true);
    const tasa = formulario.controls.recargos.at(0).controls.tasa;
    formulario.patchValue({ precioKiloExtra: 0, porcentajeIva: 100 });
    tasa.setValue(0);
    expect(formulario.valid).toBe(true);

    formulario.controls.porcentajeIva.setValue(100.01);
    tasa.setValue(-0.01);
    expect(formulario.controls.porcentajeIva.hasError('max')).toBe(true);
    expect(tasa.hasError('min')).toBe(true);
  });
});
