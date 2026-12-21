import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { SERVICIOS_SHELL } from '../../../core/integracion-shell/tokens/servicios-shell.token';
import { PASO } from '../constants/nuevo-envio.constants';
import { borrador, cobro, paquete } from '../testing/admision.fixture';
import { leerPaquete } from '../validators/paquete.validator';
import { BorradorEnvioService } from './borrador-envio.service';

describe('BorradorEnvioService', () => {
  function preparar(inicial: unknown) {
    const guardar = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        BorradorEnvioService,
        { provide: SERVICIOS_SHELL, useValue: { estado: { leer: () => inicial, guardar } } },
      ],
    });
    return { captura: TestBed.inject(BorradorEnvioService), guardar };
  }

  it('restaura la revisión y descarta el precio al volver a cotizar', () => {
    const { captura, guardar } = preparar(borrador);
    expect(captura.paso()).toBe(PASO.revision);
    expect(captura.totalRestaurado).toBe(cobro.total);
    captura.cambiarPaso(PASO.cotizacion);
    captura.conservar(cobro.total);
    expect(guardar).toHaveBeenCalledWith({
      ...borrador,
      paso: PASO.cotizacion,
      editando: true,
      ultimoTotal: null,
    });
  });

  it('ignora un estado ajeno y evita guardar formularios vacíos', () => {
    const { captura, guardar } = preparar({ paso: PASO.revision });
    expect(captura.paso()).toBe(PASO.cotizacion);
    captura.conservar(null);
    expect(guardar).toHaveBeenCalledWith(null);
  });

  it('conserva las medidas y el valor declarado al cambiar de unidad', () => {
    const { captura } = preparar(borrador);
    const grupo = captura.formulario.controls.paquete;
    captura.cambiarUnidad(paquete, 'm');
    expect(grupo.controls.unidad.value).toBe('m');
    expect(leerPaquete(grupo.getRawValue())).toEqual(paquete);
    captura.cambiarUnidad(paquete, 'cm');
    expect(grupo.getRawValue()).toEqual(borrador.datos.paquete);
  });

  it('intercambia los contactos completos y normaliza los opcionales para el registro', () => {
    const { captura, guardar } = preparar(borrador);
    captura.formulario.controls.remitente.patchValue({ direccion: '  Carrera 8  ' });
    captura.intercambiar();
    const datos = captura.prepararDatos(paquete);
    expect(datos.remitente.documento).toBe(borrador.datos.destinatario.documento);
    expect(datos.destinatario).toMatchObject({
      documento: borrador.datos.remitente.documento,
      direccion: 'Carrera 8',
      segundoNombre: undefined,
      segundoApellido: undefined,
    });
    captura.limpiar();
    expect(guardar).toHaveBeenCalledWith(null);
    expect(captura.formulario.controls.remitente.controls.documento.value).toBe('');
  });
});
