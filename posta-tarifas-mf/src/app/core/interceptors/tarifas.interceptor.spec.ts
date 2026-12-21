import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { ServiciosShell } from 'posta-mf-contrato';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SERVICIOS_SHELL } from '../integracion-shell/tokens/servicios-shell.token';
import { tarifasInterceptor } from './tarifas.interceptor';

describe('tarifasInterceptor', () => {
  const url = '/api/v1/tarifas/vigente';
  let cliente: HttpClient;
  let http: HttpTestingController;
  let visita: AbortController;
  const finalizar = vi.fn();
  const iniciar = vi.fn(() => finalizar);
  const informarErrorHttp = vi.fn();

  beforeEach(() => {
    finalizar.mockClear();
    iniciar.mockClear();
    informarErrorHttp.mockClear();
    visita = new AbortController();
    const servicios: ServiciosShell = {
      fin: visita.signal,
      carga: { iniciar },
      informarErrorHttp,
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([tarifasInterceptor])),
        provideHttpClientTesting(),
        { provide: SERVICIOS_SHELL, useValue: servicios },
      ],
    });
    cliente = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it.each([
    ['GET', 'local'],
    ['PUT', 'global'],
  ])('informa el rechazo de %s al Shell con aviso %s y lo propaga', (method, aviso) => {
    const error = vi.fn();
    cliente.request(method, url).subscribe({ error });
    expect(iniciar).toHaveBeenCalledOnce();
    expect(finalizar).not.toHaveBeenCalled();

    http.expectOne({ url, method }).flush(null, { status: 403, statusText: 'Forbidden' });

    expect(informarErrorHttp).toHaveBeenCalledWith(403, aviso);
    expect(error).toHaveBeenCalledWith(expect.objectContaining({ status: 403 }));
    expect(finalizar).toHaveBeenCalledOnce();
  });

  it('libera la carga de cada solicitud al cancelarla o completarla', () => {
    const lectura = cliente.get(url).subscribe();
    const pendiente = http.expectOne(url);
    lectura.unsubscribe();
    expect(pendiente.cancelled).toBe(true);
    expect(finalizar).toHaveBeenCalledOnce();

    cliente.get(url).subscribe();
    http.expectOne(url).flush({});
    expect(finalizar).toHaveBeenCalledTimes(2);
    expect(informarErrorHttp).not.toHaveBeenCalled();
  });

  it('al terminar la visita omite avisos tardíos y nuevas llamadas a la API', () => {
    cliente.get(url).subscribe({ error: vi.fn() });
    const pendiente = http.expectOne(url);
    visita.abort();
    pendiente.flush(null, { status: 500, statusText: 'Error' });
    cliente.get(url).subscribe();

    http.expectNone(url);
    expect(iniciar).toHaveBeenCalledOnce();
    expect(finalizar).toHaveBeenCalledOnce();
    expect(informarErrorHttp).not.toHaveBeenCalled();
  });

  it('deja pasar recursos ajenos a la API sin activar la carga', () => {
    const recurso = '/recursos/reparto.svg';
    cliente.get(recurso, { responseType: 'text' }).subscribe();
    http.expectOne(recurso).flush('<svg/>');
    expect(iniciar).not.toHaveBeenCalled();
  });
});
