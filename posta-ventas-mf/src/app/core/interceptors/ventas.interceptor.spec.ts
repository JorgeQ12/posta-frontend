import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { ServiciosShell } from 'posta-mf-contrato';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SERVICIOS_SHELL } from '../integracion-shell/tokens/servicios-shell.token';
import { ventasInterceptor } from './ventas.interceptor';

describe('ventasInterceptor', () => {
  const reporte = '/api/v1/reportes/ventas';
  let visita: AbortController;
  let cliente: HttpClient;
  let http: HttpTestingController;
  const finalizar = vi.fn();
  const iniciar = vi.fn(() => finalizar);
  const informarErrorHttp = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    visita = new AbortController();
    const servicios: ServiciosShell = {
      carga: { iniciar },
      informarErrorHttp,
      fin: visita.signal,
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([ventasInterceptor])),
        provideHttpClientTesting(),
        { provide: SERVICIOS_SHELL, useValue: servicios },
      ],
    });
    cliente = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('mantiene la carga global hasta recibir el reporte', () => {
    cliente.get(reporte).subscribe();
    expect(iniciar).toHaveBeenCalledOnce();
    expect(finalizar).not.toHaveBeenCalled();
    http.expectOne(reporte).flush({});
    expect(finalizar).toHaveBeenCalledOnce();
    expect(informarErrorHttp).not.toHaveBeenCalled();
  });

  it('informa el estado al shell y entrega el fallo a la página para la recuperación local', () => {
    const error = vi.fn();
    cliente.get(reporte).subscribe({ error });
    http.expectOne(reporte).flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(informarErrorHttp).toHaveBeenCalledWith(401, 'local');
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ status: 401 }));
    expect(finalizar).toHaveBeenCalledOnce();
  });

  it('libera la carga al cancelar sin anunciar un error', () => {
    const consulta = cliente.get(reporte).subscribe();
    const peticion = http.expectOne(reporte);
    consulta.unsubscribe();
    expect(peticion.cancelled).toBe(true);
    expect(finalizar).toHaveBeenCalledOnce();
    expect(informarErrorHttp).not.toHaveBeenCalled();
  });

  it('descarta avisos tardíos y bloquea nuevas consultas al terminar la visita', () => {
    cliente.get(reporte).subscribe({ error: vi.fn() });
    const peticion = http.expectOne(reporte);
    visita.abort();
    peticion.flush(null, { status: 503, statusText: 'Unavailable' });
    cliente.get(reporte).subscribe();
    http.expectNone(reporte);
    expect(iniciar).toHaveBeenCalledOnce();
    expect(finalizar).toHaveBeenCalledOnce();
    expect(informarErrorHttp).not.toHaveBeenCalled();
  });

  it('deja los recursos externos a la API fuera de la carga y los avisos', () => {
    const recurso = '/recursos/sin-ventas.svg';
    cliente.get(recurso).subscribe({ error: vi.fn() });
    http.expectOne(recurso).flush(null, { status: 404, statusText: 'Not Found' });
    expect(iniciar).not.toHaveBeenCalled();
    expect(informarErrorHttp).not.toHaveBeenCalled();
  });
});
