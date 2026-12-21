import { FormControl } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { borrador, paquete } from '../testing/admision.fixture';
import { leerPaquete, medidaPositiva, pesosEnteros } from './paquete.validator';

describe('Captura del paquete', () => {
  it('convierte los lados de centímetros a metros y admite coma o punto decimal', () => {
    const datos = borrador.datos.paquete;
    expect(leerPaquete(datos)).toEqual(paquete);
    expect(leerPaquete({ ...datos, unidad: 'm', largo: '0,5', ancho: '0.5', alto: '0,4' })).toEqual(
      paquete,
    );
  });

  it('distingue una medida pendiente de una no positiva o incompleta', () => {
    expect(medidaPositiva(new FormControl(''))).toEqual({ required: true });
    for (const valor of ['0', '-2', '1,', '3e2']) {
      expect(medidaPositiva(new FormControl(valor))).toEqual({ medida: true });
    }
    expect(medidaPositiva(new FormControl('0,01'))).toBeNull();
  });

  it('exige un importe entero que pueda representarse sin perder precisión', () => {
    expect(pesosEnteros(new FormControl(1500))).toBeNull();
    expect(pesosEnteros(new FormControl(1500.1))).toEqual({ entero: true });
    expect(pesosEnteros(new FormControl(Number.MAX_SAFE_INTEGER + 1))).toEqual({ entero: true });
  });
});
