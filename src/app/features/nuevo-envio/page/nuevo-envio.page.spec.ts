import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { cargaInterceptor } from '../../../core/interceptors/carga.interceptor';
import { CargaService } from '../../../core/services/carga.service';
import { ENDPOINTS_TARIFAS } from '../../tarifas/config/tarifas.endpoints';
import { ENDPOINTS_ADMISION } from '../config/admision.endpoints';
import { PASO, UNIDAD } from '../constants/nuevo-envio.constants';
import { NuevoEnvioPage } from './nuevo-envio.page';

describe('Cotización y registro de un envío', () => {
  const tarifa = {
    idTarifa: 1,
    precioBase: 45000,
    kilosBase: 5,
    precioKiloExtra: 2000,
    porcentajeIva: 0.19,
    volumenMaximo: 1,
    valorMaximo: 1500000,
    recargos: [{ desde: 0, hasta: 1500000, tasa: 0.01 }],
  };
  const paquete = { peso: '4', largo: '40', ancho: '30', alto: '20', valorDeclarado: 80000 };
  const cotizacion = {
    idTarifa: tarifa.idTarifa,
    volumen: 0.024,
    flete: 45000,
    tasaRecargo: 0.01,
    recargo: 450,
    subtotal: 45450,
    porcentajeIva: 0.19,
    iva: 8635.5,
    total: 54085.5,
  };
  let pagina: ComponentFixture<NuevoEnvioPage>;
  let envio: NuevoEnvioPage;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([cargaInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    pagina = TestBed.createComponent(NuevoEnvioPage);
    envio = pagina.componentInstance;
    http = TestBed.inject(HttpTestingController);
    pagina.detectChanges();
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush(tarifa);
    http.expectOne(ENDPOINTS_ADMISION.ciudades).flush([{ idCiudad: '11001', nombre: 'Bogotá' }]);
    envio.campos.paquete.patchValue(paquete);
    pagina.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  /** Espera el intervalo de escritura y recupera la petición de cotización actual. */
  function cotizar() {
    vi.advanceTimersByTime(250);
    return http.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.cotizar });
  }

  it('conserva peso, valor y dimensiones al cambiar la unidad en plena cotización', () => {
    const carga = TestBed.inject(CargaService);
    const original = cotizar();
    expect(carga.activa()).toBe(true);
    envio.borrador.cambiarUnidad(envio.paquete(), UNIDAD.metros);
    pagina.detectChanges();
    expect(original.cancelled).toBe(true);
    expect(carga.activa()).toBe(false);
    const actual = cotizar();
    expect(actual.request.body).toEqual({
      peso: 4,
      valorDeclarado: 80000,
      largo: 0.4,
      ancho: 0.3,
      alto: 0.2,
    });
    actual.flush(cotizacion);
    expect(envio.cotizacion()?.total).toBe(cotizacion.total);
    expect(carga.activa()).toBe(false);
  });

  it('vuelve a cotizar cuando el servidor ya tiene una tarifa distinta', () => {
    cotizar().flush({ ...cotizacion, idTarifa: 2, total: 60095 });
    expect(envio.cotizacion()).toBeNull();
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush({ ...tarifa, idTarifa: 2, precioBase: 50000 });
    pagina.detectChanges();
    cotizar().flush({ ...cotizacion, idTarifa: 2, total: 60095 });
    expect(envio.cotizacion()?.total).toBe(60095);
  });

  it('impide un doble registro y requiere otra confirmación si cambia el total', () => {
    cotizar().flush(cotizacion);
    const persona = {
      documento: '123',
      primerNombre: 'Ana',
      primerApellido: 'Díaz',
      telefono: '3000000001',
      idCiudad: '11001',
      direccion: 'Calle 10',
    };
    envio.campos.remitente.patchValue(persona);
    envio.campos.destinatario.patchValue({ ...persona, documento: '456' });
    envio.paso.set(PASO.revision);
    pagina.detectChanges();
    const formulario: HTMLFormElement = pagina.nativeElement.querySelector('#registro');
    formulario.requestSubmit();
    envio.confirmar();
    envio.confirmar();
    const venta = http.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.envios });
    expect(venta.request.body.totalAceptado).toBe(cotizacion.total);
    venta.flush(
      { cotizacion: { ...cotizacion, idTarifa: 2, total: 60095 } },
      { status: 409, statusText: 'Conflict' },
    );
    expect(envio.precioAnterior()).toBe(cotizacion.total);
    expect(envio.cotizacion()?.total).toBe(60095);
    envio.confirmar();
    http.expectNone(ENDPOINTS_ADMISION.envios);
    formulario.requestSubmit();
    envio.confirmar();
    const aceptada = http.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.envios });
    expect(aceptada.request.body.totalAceptado).toBe(60095);
    aceptada.flush({
      ...aceptada.request.body,
      numeroGuia: '9007199254740993',
      remitente: { ...aceptada.request.body.remitente, nombreCiudad: 'Bogotá' },
      destinatario: { ...aceptada.request.body.destinatario, nombreCiudad: 'Bogotá' },
      cobro: { ...cotizacion, idTarifa: 2, total: 60095 },
    });
    expect(envio.venta()?.numeroGuia).toBe('9007199254740993');
    expect(envio.paso()).toBe(PASO.cotizacion);
  });
});
