import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { ResultadoIngreso } from 'posta-mf-contrato';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RUTAS } from '../../config/rutas.config';
import { SESION } from '../config/endpoints-sesion.config';
import { sesionVigente } from '../testing/sesion.fixture';
import { SesionService } from './sesion.service';

describe('SesionService', () => {
  let canal: { onmessage: (() => void) | null; close: () => void; postMessage: () => void };
  let sesiones: SesionService;
  let http: HttpTestingController;
  const datos = { usuario: 'ejemplo', clave: 'ejemplo' };
  const router = { navigate: vi.fn(), navigateByUrl: vi.fn() };

  beforeEach(() => {
    canal = { onmessage: null, close: vi.fn(), postMessage: vi.fn() };
    vi.stubGlobal(
      'BroadcastChannel',
      vi.fn(function () {
        return canal;
      }),
    );
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: router },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    sesiones = TestBed.inject(SesionService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    http.verify();
  });

  async function recuperar() {
    const respuesta = sesiones.recuperar();
    const cuenta = sesionVigente();
    http.expectOne({ method: 'GET', url: SESION }).flush({ ...cuenta, extra: 1 });
    expect(await respuesta).toBe(true);
    expect(sesiones.sesion()).toEqual(cuenta);
  }

  it('al cambiar de cuenta en otra pestaña cancela el ingreso sin volver a publicar', async () => {
    await recuperar();
    const ingreso = sesiones.ingresar(datos, new AbortController().signal);
    const solicitud = http.expectOne(SESION);
    canal.onmessage!();
    expect(solicitud.cancelled).toBe(true);
    expect(await ingreso).toBe(ResultadoIngreso.Cancelado);
    expect(sesiones.sesion()).toBeNull();
    expect(router.navigate).toHaveBeenCalledOnce();
    expect(canal.postMessage).not.toHaveBeenCalled();
  });

  it('reutiliza la cuenta vigente y conserva solo sus datos públicos', async () => {
    await recuperar();
    expect(await sesiones.recuperar()).toBe(true);
    http.expectNone(SESION);
  });

  it('descarta la recuperación fallida y el ingreso que devuelve una cuenta incompleta', async () => {
    const recuperacion = sesiones.recuperar();
    http.expectOne(SESION).flush(null, { status: 401, statusText: 'Sin sesión' });
    expect(await recuperacion).toBe(false);
    const ingreso = sesiones.ingresar(datos, new AbortController().signal);
    http.expectOne(SESION).flush({ usuario: datos.usuario });
    expect(await ingreso).toBe(ResultadoIngreso.Incompleta);
    expect(sesiones.sesion()).toBeNull();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('expira la cuenta ante un 401 de cierre sin esperar una segunda petición', async () => {
    await recuperar();
    const cierre = sesiones.cerrar();
    http.expectOne({ method: 'DELETE', url: SESION }).flush(null, {
      status: 401,
      statusText: 'Sesión vencida',
    });
    await cierre;
    expect(sesiones.sesion()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith([RUTAS.ingreso], {
      replaceUrl: true,
      queryParams: { expirada: 1 },
    });
    await sesiones.cerrar();
    http.expectNone(SESION);
  });

  it('evita iniciar una petición para una visita ya revocada', async () => {
    expect(await sesiones.ingresar(datos, AbortSignal.abort())).toBe(ResultadoIngreso.Cancelado);
    http.expectNone(SESION);
  });

  it('abre Nuevo envío después de recibir una identidad válida', async () => {
    const resultado = sesiones.ingresar(datos, new AbortController().signal);
    const peticion = http.expectOne({ method: 'POST', url: SESION });
    expect(peticion.request.body).toEqual(datos);
    peticion.flush({ ...sesionVigente() });
    expect(await resultado).toBe(ResultadoIngreso.Aceptado);
    expect(router.navigateByUrl).toHaveBeenCalledWith(RUTAS.nuevoEnvio, { replaceUrl: true });
  });

  it.each([
    [401, ResultadoIngreso.Credenciales],
    [403, ResultadoIngreso.Origen],
    [503, ResultadoIngreso.Notificado],
    [400, ResultadoIngreso.Error],
  ] as const)('clasifica el rechazo HTTP %i sin navegar', async (status, esperado) => {
    const resultado = sesiones.ingresar(datos, new AbortController().signal);
    http.expectOne(SESION).flush(null, { status, statusText: 'Error' });
    expect(await resultado).toBe(esperado);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('cancela el ingreso pendiente cuando se desmonta Login', async () => {
    const visita = new AbortController();
    const resultado = sesiones.ingresar(datos, visita.signal);
    const peticion = http.expectOne(SESION);
    visita.abort();
    expect(peticion.cancelled).toBe(true);
    expect(await resultado).toBe(ResultadoIngreso.Cancelado);
    expect(sesiones.sesion()).toBeNull();
  });

  it('ignora una expiración ajena y permite reintentar un cierre fallido', async () => {
    await recuperar();
    const original = sesiones.sesion();
    sesiones.vencer(sesionVigente());
    const intento = sesiones.cerrar();
    http.expectOne({ method: 'DELETE', url: SESION }).flush(null, {
      status: 503,
      statusText: 'Servicio no disponible',
    });
    await expect(intento).rejects.toMatchObject({ status: 503 });
    expect(sesiones.sesion()).toBe(original);
    const cierre = sesiones.cerrar();
    http.expectOne({ method: 'DELETE', url: SESION }).flush(null);
    await cierre;
    expect(sesiones.sesion()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith([RUTAS.ingreso], {
      replaceUrl: true,
      queryParams: {},
    });
  });
});
