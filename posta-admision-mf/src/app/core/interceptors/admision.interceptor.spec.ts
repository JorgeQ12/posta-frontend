import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { environment } from '../../../environments/environment';
import { SERVICIOS_SHELL } from '../integracion-shell/tokens/servicios-shell.token';
import { admisionInterceptor } from './admision.interceptor';
import { EN_SEGUNDO_PLANO } from './tokens/segundo-plano.token';

describe('admisionInterceptor', () => {
  const url = environment.apiUrl + '/envios';

  function preparar() {
    const finalizar = vi.fn();
    const iniciar = vi.fn(() => finalizar);
    const informarErrorHttp = vi.fn();
    const cierre = new AbortController();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([admisionInterceptor])),
        provideHttpClientTesting(),
        {
          provide: SERVICIOS_SHELL,
          useValue: { carga: { iniciar }, informarErrorHttp, fin: cierre.signal },
        },
      ],
    });
    return {
      http: TestBed.inject(HttpClient),
      red: TestBed.inject(HttpTestingController),
      iniciar,
      finalizar,
      informarErrorHttp,
      cierre,
    };
  }

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('libera la carga al cancelar y omite recursos externos a la API', () => {
    const { http, red, iniciar, finalizar } = preparar();
    http.get('/icono.svg').subscribe();
    red.expectOne('/icono.svg').flush('svg');
    const consulta = http.get(url).subscribe();
    red.expectOne(url);
    expect(iniciar).toHaveBeenCalledTimes(1);
    expect(finalizar).not.toHaveBeenCalled();
    consulta.unsubscribe();
    expect(finalizar).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['GET', false, 'local'],
    ['POST', false, 'global'],
    ['POST', true, 'local'],
  ] as const)('notifica %s con segundo plano %s como %s', (metodo, fondo, aviso) => {
    const { http, red, iniciar, finalizar, informarErrorHttp } = preparar();
    const context = new HttpContext().set(EN_SEGUNDO_PLANO, fondo);
    http.request(metodo, url, { context }).subscribe({ error: vi.fn() });
    red.expectOne(url).flush({}, { status: 403, statusText: 'Forbidden' });
    expect(informarErrorHttp).toHaveBeenCalledWith(403, aviso);
    expect(iniciar).toHaveBeenCalledTimes(fondo ? 0 : 1);
    expect(finalizar).toHaveBeenCalledTimes(fondo ? 0 : 1);
  });

  it('no despacha peticiones de una visita revocada', () => {
    const { http, red, cierre, iniciar } = preparar();
    cierre.abort();
    http.get(url).subscribe();
    red.expectNone(url);
    expect(iniciar).not.toHaveBeenCalled();
  });
});
