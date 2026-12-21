import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { vi } from 'vitest';

import { environment } from '../../../environments/environment';
import { PARAMETRO_SESION_EXPIRADA, RUTAS } from '../../config/rutas.config';
import { ErrorModal } from '../../shared/components/modal/enums/error-modal.enum';
import { ModalService } from '../../shared/components/modal/services/modal.service';
import { ENDPOINTS_SESION } from '../config/sesion.endpoints';
import { CargaService } from '../services/carga.service';
import { SesionService } from '../services/sesion.service';
import { cargaInterceptor } from './carga.interceptor';
import { erroresInterceptor } from './errores.interceptor';
import { sesionInterceptor } from './sesion.interceptor';

describe('Sesión, carga y errores HTTP', () => {
  const ruta = ENDPOINTS_SESION.sesion;
  const protegida = environment.apiUrl + '/ciudades';
  const navegar = vi.fn();
  const redirigir = vi.fn();
  let http: HttpTestingController;
  let cliente: HttpClient;
  let sesiones: SesionService;
  let carga: CargaService;
  let modales: ModalService;

  beforeEach(() => {
    vi.clearAllMocks();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(
          withInterceptors([cargaInterceptor, sesionInterceptor, erroresInterceptor]),
        ),
        provideHttpClientTesting(),
        { provide: Router, useValue: { navigate: navegar, navigateByUrl: redirigir } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    cliente = TestBed.inject(HttpClient);
    carga = TestBed.inject(CargaService);
    modales = TestBed.inject(ModalService);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    http.verify();
  });

  /** Inicia la sesión con una respuesta válida de Seguridad. */
  function iniciar(usuario = 'operador') {
    sesiones = TestBed.inject(SesionService);
    sesiones.iniciar({ usuario, clave: 'prueba' }).subscribe();
    http.expectOne({ method: 'POST', url: ruta }).flush({
      usuario,
      expiraEnUtc: new Date(Date.now() + 60000).toISOString(),
    });
  }

  /** Simula la respuesta de una ruta protegida sin interrumpir la ejecución del spec. */
  function consultar(url = protegida) {
    cliente.get(url).subscribe({ error: vi.fn() });
    return http.expectOne(url);
  }

  it('una sesión vencida redirige una sola vez aunque fallen dos consultas', () => {
    iniciar();
    const primera = consultar();
    const segunda = consultar();
    primera.flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(carga.activa()).toBe(true);
    segunda.flush(null, { status: 401, statusText: 'Unauthorized' });
    expect(carga.activa()).toBe(false);
    expect(sesiones.sesion()).toBeNull();
    expect(navegar).toHaveBeenCalledExactlyOnceWith([RUTAS.ingreso], {
      replaceUrl: true,
      queryParams: { [PARAMETRO_SESION_EXPIRADA]: 1 },
    });
  });

  it('ignora respuestas tardías de una sesión anterior y errores de recursos externos', () => {
    iniciar();
    const pendiente = consultar();
    iniciar('consulta');
    pendiente.flush(null, { status: 401, statusText: 'Unauthorized' });
    consultar('/recursos/imagen.svg').flush(null, { status: 401, statusText: 'Unauthorized' });
    consultar().flush(null, { status: 403, statusText: 'Forbidden' });
    expect(navegar).not.toHaveBeenCalled();
    expect(sesiones.sesion()?.usuario).toBe('consulta');
    expect(modales.error()).toBeNull();
  });

  it('recupera la cookie otra vez si la sesión en memoria vence mientras se trabaja', () => {
    iniciar();
    const fecha = vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 120000);
    try {
      sesiones.recuperar().subscribe();
      expect(sesiones.sesion()).toBeNull();
      http.expectOne({ method: 'GET', url: ruta }).flush({
        usuario: 'consulta',
        expiraEnUtc: new Date(Date.now() + 60000).toISOString(),
      });
      expect(sesiones.sesion()?.usuario).toBe('consulta');
    } finally {
      fecha.mockRestore();
    }
  });

  it('avisa de los cambios sin compartir credenciales y cancela la recuperación en otra pestaña', () => {
    const canal = { postMessage: vi.fn(), close: vi.fn(), onmessage: vi.fn() };
    vi.stubGlobal(
      'BroadcastChannel',
      class {
        constructor() {
          return canal;
        }
      },
    );
    iniciar();
    expect(canal.postMessage).toHaveBeenCalledExactlyOnceWith(null);
    sesiones.descartar();
    const completa = vi.fn();
    sesiones.recuperar().subscribe({ complete: completa });
    const pendiente = http.expectOne(ruta);
    canal.onmessage();
    expect(pendiente.cancelled).toBe(true);
    expect(completa).toHaveBeenCalledOnce();
    expect(redirigir).toHaveBeenCalledWith(RUTAS.ingreso, { replaceUrl: true });
    expect(carga.activa()).toBe(false);
  });

  it('mantiene el primer aviso y distingue desconexiones de errores del servicio', () => {
    consultar().error(new ProgressEvent('error'));
    expect(modales.error()).toBe(ErrorModal.Conexion);
    consultar().flush(null, { status: 503, statusText: 'Unavailable' });
    expect(modales.error()).toBe(ErrorModal.Conexion);
    modales.cerrar();
    consultar().flush(null, { status: 500, statusText: 'Server error' });
    expect(modales.error()).toBe(ErrorModal.Servicio);
    expect(carga.activa()).toBe(false);
  });

  it('mantiene la carga tras cerrar sesión sin BroadcastChannel hasta cancelar la consulta pendiente', () => {
    vi.stubGlobal('BroadcastChannel', undefined);
    iniciar();
    const consulta = cliente.get(protegida).subscribe();
    const pendiente = http.expectOne(protegida);
    sesiones.cerrar().subscribe();
    http
      .expectOne({ method: 'DELETE', url: ruta })
      .flush(null, { status: 204, statusText: 'No Content' });
    expect(sesiones.sesion()).toBeNull();
    expect(carga.activa()).toBe(true);
    consulta.unsubscribe();
    expect(pendiente.cancelled).toBe(true);
    expect(carga.activa()).toBe(false);
  });
});
