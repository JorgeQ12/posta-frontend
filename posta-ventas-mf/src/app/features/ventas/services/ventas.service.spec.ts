import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorVentas } from '../enums/ventas.enum';
import { envio, reporte, venta } from '../testing/ventas.fixture';
import { VentasService } from './ventas.service';

describe('VentasService', () => {
  const urlReporte = '/api/v1/reportes/ventas';
  const urlEnvio = `/api/v1/envios/${venta.numeroGuia}`;
  let ventas: VentasService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), VentasService],
    });
    ventas = TestBed.inject(VentasService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  it('consulta el historial inicial sin enviar un prefijo vacío', () => {
    ventas.buscar('', false);
    const consulta = http.expectOne((peticion) => peticion.url === urlReporte);
    expect(consulta.request.method).toBe('GET');
    expect(consulta.request.params.get('pagina')).toBe('1');
    expect(consulta.request.params.get('tamano')).toBe('6');
    expect(consulta.request.params.has('prefijoGuia')).toBe(false);
    consulta.flush(reporte);
    expect(ventas.resultado()).toEqual(reporte);
    expect(ventas.estaConsultando()).toBe(false);
  });

  it('reinicia la espera al escribir y cancela la solicitud si el filtro deja de ser válido', () => {
    vi.useFakeTimers();
    ventas.buscar('922', false);
    vi.advanceTimersByTime(299);
    ventas.buscar('9223', false);
    vi.advanceTimersByTime(299);
    http.expectNone((peticion) => peticion.url === urlReporte);
    vi.advanceTimersByTime(1);
    const consulta = http.expectOne((peticion) => peticion.url === urlReporte);
    expect(consulta.request.params.get('prefijoGuia')).toBe('9223');
    expect(ventas.estaConsultando()).toBe(true);

    ventas.buscar(null, false);
    expect(consulta.cancelled).toBe(true);
    expect(ventas.estaConsultando()).toBe(false);
    expect(ventas.error()).toBeNull();
    expect(ventas.resultado()).toBeNull();
  });

  it('consulta el prefijo confirmado de inmediato y recupera la página que falló', () => {
    ventas.buscar('922', true);
    http.expectOne((peticion) => peticion.url === urlReporte).flush(reporte);
    ventas.consultarPagina(2, '922');
    const siguiente = http.expectOne((peticion) => peticion.url === urlReporte);
    expect(siguiente.request.params.get('pagina')).toBe('2');
    expect(siguiente.request.params.get('prefijoGuia')).toBe('922');
    siguiente.flush(null, { status: 503, statusText: 'Unavailable' });
    expect(ventas.error()).toEqual({ tipo: ErrorVentas.Reporte, pagina: 2 });
    expect(ventas.resultado()).toBeNull();

    ventas.consultarPagina(2, '922');
    const segunda = { ...reporte, pagina: 2, totalRegistros: 7 };
    http.expectOne((peticion) => peticion.url === urlReporte).flush(segunda);
    expect(ventas.error()).toBeNull();
    expect(ventas.resultado()).toEqual(segunda);
  });

  it('reutiliza el detalle exacto al pedir el documento de la misma guía', () => {
    ventas.buscar(venta.numeroGuia, true);
    http.expectOne({ method: 'GET', url: urlEnvio }).flush(envio);
    expect(ventas.resultado()?.ventas).toEqual([venta]);

    const recibir = vi.fn();
    ventas.consultarDocumento(venta.numeroGuia, recibir);
    expect(recibir).toHaveBeenCalledWith(envio);
    http.expectNone(urlEnvio);
    expect(ventas.estaConsultando()).toBe(false);
  });

  it('conserva el listado cuando el documento consultado ya no existe', () => {
    ventas.buscar('', true);
    http.expectOne((peticion) => peticion.url === urlReporte).flush(reporte);
    const recibir = vi.fn();
    ventas.consultarDocumento(venta.numeroGuia, recibir);
    http.expectOne(urlEnvio).flush(null, { status: 404, statusText: 'Not Found' });
    expect(ventas.error()).toEqual({
      tipo: ErrorVentas.GuiaNoEncontrada,
      numeroGuia: venta.numeroGuia,
    });
    expect(recibir).not.toHaveBeenCalled();
    expect(ventas.resultado()).toEqual(reporte);
  });

  it('distingue una falla de consulta de una guía inexistente', () => {
    ventas.buscar(venta.numeroGuia, true);
    http.expectOne(urlEnvio).flush(null, { status: 503, statusText: 'Unavailable' });
    expect(ventas.error()).toEqual({ tipo: ErrorVentas.ConsultaGuia });
    expect(ventas.estaConsultando()).toBe(false);
  });
});
