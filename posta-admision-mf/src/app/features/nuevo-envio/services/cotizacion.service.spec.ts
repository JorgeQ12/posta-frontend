import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SERVICIOS_SHELL } from '../../../core/integracion-shell/tokens/servicios-shell.token';
import type { Tarifa } from '../models/admision-api.model';
import { borrador, cobro, paquete, tarifa } from '../testing/admision.fixture';
import { AdmisionService } from './admision.service';
import { BorradorEnvioService } from './borrador-envio.service';
import { CotizacionService } from './cotizacion.service';

describe('CotizacionService', () => {
  function preparar() {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const lectura = new Subject<Tarifa>();
    const cambios = new Subject<unknown>();
    const cotizar = vi
      .fn<AdmisionService['cotizar']>()
      .mockReturnValue(of({ ...tarifa, ...cobro }));
    const consultarTarifa = vi.fn(() => lectura);
    const interpretarError = vi.fn(() => ({
      rechazada: true,
      fueraDeLimites: false,
      detalle: 'Sin acceso',
    }));
    TestBed.configureTestingModule({
      providers: [
        BorradorEnvioService,
        CotizacionService,
        { provide: AdmisionService, useValue: { consultarTarifa, cotizar, interpretarError } },
        {
          provide: SERVICIOS_SHELL,
          useValue: {
            cambiosTarifa: {
              suscribir(recibir: (dato: unknown) => void) {
                const suscripcion = cambios.subscribe(recibir);
                return () => suscripcion.unsubscribe();
              },
            },
          },
        },
      ],
    });
    const grupo = TestBed.inject(BorradorEnvioService).formulario.controls.paquete;
    return {
      precios: TestBed.inject(CotizacionService),
      lectura,
      cambios,
      cotizar,
      grupo,
      consultarTarifa,
      interpretarError,
    };
  }

  afterEach(() => {
    vi.useRealTimers();
  });

  it('descarta la tarifa recibida por el canal si falla la lectura autorizada', () => {
    const { lectura, cambios, precios, consultarTarifa } = preparar();
    cambios.next({ ...tarifa, idTarifa: 10 });
    lectura.error(new Error('Acceso denegado'));
    cambios.next({ ...tarifa, idTarifa: 11 });
    expect(precios.tarifa()).toBeNull();
    expect(precios.errorTarifa()).toBe(true);
    const reintento = new Subject<Tarifa>();
    consultarTarifa.mockReturnValue(reintento);
    precios.cargarTarifa();
    reintento.next(tarifa);
    expect(precios.tarifa()).toEqual(tarifa);
    expect(precios.errorTarifa()).toBe(false);
  });

  it('omite el sondeo si faltan datos, hay una consulta o ya se revisa la versión', () => {
    const { precios, lectura, grupo, consultarTarifa } = preparar();
    precios.actualizar(true);
    lectura.next(tarifa);
    precios.actualizar(true);
    grupo.setValue(borrador.datos.paquete);
    precios.actualizar(true);
    expect(consultarTarifa).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(250);
    precios.actualizar(true);
    precios.actualizar(false);
    expect(consultarTarifa).toHaveBeenCalledTimes(2);
    expect(consultarTarifa).toHaveBeenLastCalledWith(true);
    grupo.controls.peso.setValue('4');
    lectura.next({ ...tarifa, idTarifa: 2 });
    expect(precios.tarifa()).toBe(tarifa);
    precios.detenerRevision();
    expect(lectura.observed).toBe(false);
  });

  it('rechaza precios basados en versiones antiguas y vuelve a leer las desconocidas', () => {
    const { precios, lectura, grupo, cotizar, consultarTarifa } = preparar();
    lectura.next({ ...tarifa, idTarifa: 2 });
    cotizar
      .mockReturnValueOnce(of({ ...tarifa, ...cobro, idTarifa: 1 }))
      .mockReturnValueOnce(of({ ...tarifa, ...cobro, idTarifa: 3 }));
    grupo.setValue(borrador.datos.paquete);
    vi.advanceTimersByTime(250);
    expect(precios.errorPrecio()).not.toBeNull();
    expect(precios.cotizacion()).toBeNull();
    grupo.controls.peso.setValue('4');
    vi.advanceTimersByTime(250);
    expect(consultarTarifa).toHaveBeenCalledTimes(2);
    lectura.next({ ...tarifa, idTarifa: 2 });
    expect(precios.errorPrecio()).not.toBeNull();
    expect(precios.cobro()).toBeNull();
  });

  it('revisa los topes si el servidor rechaza el paquete y conserva el motivo', () => {
    const { precios, lectura, grupo, cotizar, consultarTarifa, interpretarError } = preparar();
    lectura.next(tarifa);
    interpretarError.mockReturnValue({
      rechazada: false,
      fueraDeLimites: true,
      detalle: 'Excede el volumen',
    });
    cotizar.mockReturnValueOnce(throwError(() => new Error('Excedido')));
    grupo.setValue(borrador.datos.paquete);
    vi.advanceTimersByTime(250);
    expect(precios.errorPrecio()?.detalle).toBe('Excede el volumen');
    expect(precios.consultando()).toBe(false);
    expect(consultarTarifa).toHaveBeenCalledTimes(2);
    lectura.next({ ...tarifa, idTarifa: 2, volumenMaximo: 0.01 });
    expect(precios.excedido()).toBe(true);
    expect(precios.cobro()).toBeNull();
  });

  it('aplica una contrapropuesta únicamente a la tarifa que originó la revisión', () => {
    const { precios, lectura, grupo } = preparar();
    lectura.next(tarifa);
    grupo.setValue(borrador.datos.paquete);
    vi.advanceTimersByTime(250);
    const nuevoPrecio = { ...cobro, total: 2200 };
    precios.recibirContrapropuesta(cobro.total, nuevoPrecio, tarifa);
    expect(precios.precioAnterior()).toBe(cobro.total);
    expect(precios.cotizacion()).toBe(nuevoPrecio);
    precios.revisarLimites({ ...tarifa, idTarifa: 2 }, 'Otra tarifa');
    expect(precios.cotizacion()).toBe(nuevoPrecio);
    precios.revisarLimites(tarifa, 'Cambió el tope');
    expect(precios.errorPrecio()).toEqual({ detalle: 'Cambió el tope', fueraDeLimites: true });
    expect(precios.cotizacion()).toBeNull();
  });

  it('espera la lectura inicial y adopta solo la versión válida más reciente', () => {
    const { precios, lectura, cambios } = preparar();
    cambios.next({ ...tarifa, idTarifa: 3 });
    cambios.next({ idTarifa: 9 });
    cambios.next({ ...tarifa, idTarifa: 2 });
    expect(precios.tarifa()).toBeNull();
    lectura.next(tarifa);
    cambios.next(tarifa);
    expect(precios.tarifa()?.idTarifa).toBe(3);
  });

  it('muestra el estimado mientras agrupa ediciones y solo confirma el precio oficial', () => {
    const { precios, lectura, cotizar, grupo } = preparar();
    lectura.next(tarifa);
    grupo.setValue({ ...borrador.datos.paquete, peso: '4' });
    vi.advanceTimersByTime(150);
    grupo.controls.peso.setValue('3');
    vi.advanceTimersByTime(249);
    expect(precios.cobro()).toEqual(cobro);
    expect(precios.consultando()).toBe(true);
    expect(precios.cotizacion()).toBeNull();
    expect(cotizar).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(cotizar).toHaveBeenCalledExactlyOnceWith(paquete, false);
    expect(precios.cotizacion()?.total).toBe(cobro.total);
    expect(precios.consultando()).toBe(false);
  });

  it('cancela la cotización al exceder los topes y retira el estimado', () => {
    const { precios, lectura, cotizar, grupo } = preparar();
    lectura.next(tarifa);
    grupo.setValue(borrador.datos.paquete);
    grupo.controls.valorDeclarado.setValue(tarifa.valorMaximo + 1);
    vi.advanceTimersByTime(250);
    expect(precios.excedido()).toBe(true);
    expect(precios.cobro()).toBeNull();
    expect(cotizar).not.toHaveBeenCalled();
  });
});
