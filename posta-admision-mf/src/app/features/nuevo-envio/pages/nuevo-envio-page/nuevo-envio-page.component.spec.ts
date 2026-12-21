import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ResultadoModal, TipoModal } from 'posta-mf-contrato';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appConfig } from '../../../../app.config';
import { SERVICIOS_SHELL } from '../../../../core/integracion-shell/tokens/servicios-shell.token';
import { ENDPOINTS_ADMISION } from '../../config/endpoints-admision.config';
import { PASO } from '../../constants/nuevo-envio.constants';
import { BorradorEnvioService } from '../../services/borrador-envio.service';
import { CotizacionService } from '../../services/cotizacion.service';
import { borrador, ciudades, cobro, envio, paquete, tarifa } from '../../testing/admision.fixture';
import { NuevoEnvioPageComponent } from './nuevo-envio-page.component';

describe('NuevoEnvioPageComponent', () => {
  beforeEach(() => {
    if (!HTMLElement.prototype.scrollIntoView) {
      HTMLElement.prototype.scrollIntoView = vi.fn();
      return () => {
        Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
      };
    }
    return undefined;
  });

  it('regresa a la revisión al editar el paquete y valida las personas antes de continuar', () => {
    const { vista, enviar, captura, mostrar } = preparar(ResultadoModal.Confirmado);
    const raiz: HTMLElement = vista.nativeElement;
    const paso = (posicion: number) => {
      raiz.querySelectorAll<HTMLButtonElement>('.pasos button')[posicion]!.click();
      vista.detectChanges();
    };
    paso(0);
    expect(captura.paso()).toBe(PASO.cotizacion);
    enviar();
    vista.detectChanges();
    expect(captura.paso()).toBe(PASO.revision);
    paso(1);
    const telefono = captura.formulario.controls.remitente.controls.telefono;
    telefono.setValue('');
    enviar();
    vista.detectChanges();
    expect(telefono.touched).toBe(true);
    expect(captura.paso()).toBe(PASO.personas);
    telefono.setValue(borrador.datos.remitente.telefono);
    enviar();
    vista.detectChanges();
    expect(captura.paso()).toBe(PASO.revision);
    expect(mostrar).not.toHaveBeenCalled();
  });

  it('limpia los datos solo al recibir la confirmación para el borrador', async () => {
    const { vista, guardar, captura, mostrar } = preparar(ResultadoModal.Confirmado);
    const raiz: HTMLElement = vista.nativeElement;
    raiz.querySelector<HTMLButtonElement>('.pasos button')!.click();
    vista.detectChanges();
    const limpiar = [...raiz.querySelectorAll('button')].find((b) =>
      b.textContent?.includes('Limpiar datos'),
    )!;
    limpiar.click();
    expect(guardar).not.toHaveBeenCalled();
    await Promise.resolve();
    vista.detectChanges();
    expect(mostrar).toHaveBeenCalledWith(
      expect.objectContaining({ icono: 'borrador' }),
      expect.any(AbortSignal),
    );
    expect(guardar).toHaveBeenCalledExactlyOnceWith(null);
    expect(captura.editando()).toBe(false);
    expect(captura.formulario.controls.remitente.controls.documento.value).toBe('');
  });

  it('revoca la confirmación pendiente si cambian los límites durante el sondeo', async () => {
    const { precios, vista, captura, mostrar, enviar, red } = preparar(ResultadoModal.Confirmado);
    enviar();
    const cancelar = mostrar.mock.calls[0]![1];
    window.dispatchEvent(new Event('focus'));
    red
      .expectOne(ENDPOINTS_ADMISION.vigente)
      .flush({ ...tarifa, idTarifa: 2, volumenMaximo: 0.01 });
    vista.detectChanges();
    expect(precios.excedido()).toBe(true);
    expect(cancelar.aborted).toBe(true);
    expect(captura.paso()).toBe(PASO.cotizacion);
    await Promise.resolve();
    red.expectNone(ENDPOINTS_ADMISION.registrar);
  });

  it('regresa a cotización al rechazar el servidor los límites del paquete', async () => {
    const { enviar, red, captura, precios, vista } = preparar(ResultadoModal.Confirmado);
    enviar();
    await Promise.resolve();
    red.expectOne(ENDPOINTS_ADMISION.registrar).flush(
      { detail: 'Revisa las medidas' },
      {
        status: 422,
        statusText: 'Fuera de límites',
      },
    );
    expect(vista.componentInstance.guardando()).toBe(false);
    expect(captura.paso()).toBe(PASO.cotizacion);
    expect(precios.errorPrecio()?.fueraDeLimites).toBe(true);
    red.expectOne(ENDPOINTS_ADMISION.vigente).flush(tarifa);
    expect(captura.formulario.controls.paquete.getRawValue()).toEqual(borrador.datos.paquete);
  });

  it.each([400, 403, 503])(
    'retiene los datos y libera la página tras el rechazo %i',
    async (status) => {
      const { enviar, red, captura, vista, guardar } = preparar(ResultadoModal.Confirmado);
      enviar();
      await Promise.resolve();
      red.expectOne(ENDPOINTS_ADMISION.registrar).flush(
        { errors: { paquete: ['Revisar dimensiones'] } },
        {
          status,
          statusText: 'Fallo del registro',
        },
      );
      vista.detectChanges();
      expect(captura.paso()).toBe(PASO.revision);
      expect(vista.componentInstance.guardando()).toBe(false);
      expect(guardar).not.toHaveBeenCalled();
      expect(vista.nativeElement.textContent.includes('Revisar dimensiones')).toBe(status !== 403);
    },
  );

  function preparar(respuesta?: ResultadoModal) {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const guardar = vi.fn();
    const mostrar = vi.fn(async (_solicitud: unknown, _cancelar: AbortSignal) => respuesta);
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: SERVICIOS_SHELL,
          useValue: {
            estado: { leer: () => borrador, guardar },
            modales: respuesta ? { mostrar } : undefined,
          },
        },
      ],
    });
    const vista = TestBed.createComponent(NuevoEnvioPageComponent);
    const red = TestBed.inject(HttpTestingController);
    red.expectOne(ENDPOINTS_ADMISION.vigente).flush(tarifa);
    red.expectOne(ENDPOINTS_ADMISION.ciudades).flush(ciudades);
    vi.advanceTimersByTime(250);
    red.expectOne(ENDPOINTS_ADMISION.cotizar).flush({ ...tarifa, ...cobro });
    vista.detectChanges();
    const formulario: HTMLFormElement = vista.nativeElement.querySelector('#registro');
    const enviar = () => formulario.dispatchEvent(new Event('submit', { cancelable: true }));
    return {
      vista,
      red,
      guardar,
      mostrar,
      enviar,
      captura: vista.debugElement.injector.get(BorradorEnvioService),
      precios: vista.debugElement.injector.get(CotizacionService),
    };
  }

  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    vi.useRealTimers();
  });

  it('conserva el borrador al salir sin disponer de las confirmaciones del Shell', () => {
    const { vista, enviar, red, guardar } = preparar();
    enviar();
    red.expectNone(ENDPOINTS_ADMISION.registrar);
    vista.destroy();
    expect(guardar).toHaveBeenCalledWith(borrador);
  });

  it('mantiene la revisión si se cancela la confirmación', async () => {
    const { mostrar, enviar, red, captura } = preparar(ResultadoModal.Cancelado);
    enviar();
    await Promise.resolve();
    expect(mostrar).toHaveBeenCalledWith(
      expect.objectContaining({ tipo: TipoModal.Confirmacion }),
      expect.any(AbortSignal),
    );
    red.expectNone(ENDPOINTS_ADMISION.registrar);
    expect(captura.paso()).toBe(PASO.revision);
  });

  it('registra una sola vez el total confirmado y limpia solo al recibir la guía', async () => {
    const { enviar, red, vista, guardar, mostrar } = preparar(ResultadoModal.Confirmado);
    enviar();
    enviar();
    await Promise.resolve();
    expect(mostrar).toHaveBeenCalledTimes(1);
    const venta = red.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.registrar });
    expect(venta.request.body).toMatchObject({ paquete, totalAceptado: cobro.total });
    expect(vista.componentInstance.guardando()).toBe(true);
    expect(guardar).not.toHaveBeenCalled();
    venta.flush(envio);
    expect(vista.componentInstance.guardando()).toBe(false);
    expect(guardar).toHaveBeenCalledWith(null);
    vista.destroy();
    expect(guardar).toHaveBeenCalledTimes(1);
  });

  it('requiere una decisión nueva ante el cambio de precio devuelto por el servidor', async () => {
    const { enviar, red, precios, captura } = preparar(ResultadoModal.Confirmado);
    enviar();
    await Promise.resolve();
    const oferta = { ...cobro, total: 2000 };
    red
      .expectOne(ENDPOINTS_ADMISION.registrar)
      .flush({ cotizacion: oferta }, { status: 409, statusText: 'Conflict' });
    expect(precios.precioAnterior()).toBe(cobro.total);
    expect(precios.cotizacion()).toEqual(oferta);
    expect(captura.paso()).toBe(PASO.revision);
    red.expectNone(ENDPOINTS_ADMISION.registrar);
  });
});
