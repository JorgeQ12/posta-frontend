import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TipoModal } from 'posta-mf-contrato';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SESION } from '../autenticacion/config/endpoints-sesion.config';
import { CargaService } from '../carga/services/carga.service';
import { ModalService } from '../modales/services/modal.service';
import { respuestaInterceptor } from './respuesta.interceptor';

describe('respuestaInterceptor', () => {
  let http: HttpTestingController;
  let carga: CargaService;
  const mostrar = vi.fn();

  beforeEach(() => {
    mostrar.mockClear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([respuestaInterceptor])),
        provideHttpClientTesting(),
        { provide: ModalService, useValue: { mostrar } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    carga = TestBed.inject(CargaService);
  });

  afterEach(() => http.verify());

  it('comparte el fallo con el modal y lo propaga al solicitante', () => {
    const error = vi.fn();
    TestBed.inject(HttpClient).get(SESION).subscribe({ error });
    expect(carga.activa()).toBe(true);
    http.expectOne(SESION).flush(null, { status: 500, statusText: 'Error' });
    expect(mostrar).toHaveBeenCalledWith({ tipo: TipoModal.Error, estado: 500 });
    expect(error).toHaveBeenCalledOnce();
    expect(carga.activa()).toBe(false);
  });

  it('libera la carga de una petición cancelada sin abrir un aviso', () => {
    const subscripcion = TestBed.inject(HttpClient).get(SESION).subscribe();
    const peticion = http.expectOne(SESION);
    subscripcion.unsubscribe();
    expect(peticion.cancelled).toBe(true);
    expect(mostrar).not.toHaveBeenCalled();
    expect(carga.activa()).toBe(false);
  });
});
