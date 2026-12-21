import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { habilitarDialogos } from '../../testing/dialogo';
import { appConfig } from './app.config';
import { ENDPOINTS_ADMISION } from './features/nuevo-envio/config/admision.endpoints';
import { AppComponent } from './app.component';
import { ENDPOINTS_SESION } from './core/config/sesion.endpoints';
import { ENDPOINTS_VENTAS } from './features/ventas/config/ventas.endpoints';
import { ENDPOINTS_TARIFAS } from './features/tarifas/config/tarifas.endpoints';
import { RUTAS } from './config/rutas.config';

describe('Navegación de Posta', () => {
  habilitarDialogos();
  let pagina: ComponentFixture<AppComponent>;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    pagina = TestBed.createComponent(AppComponent);
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    pagina.detectChanges();
  });

  afterEach(() => http.verify());

  /** Simula la respuesta de Seguridad al entrar directamente en Ventas. */
  async function abrirVentas(expiraEnUtc: string | null) {
    const navegacion = router.navigateByUrl(RUTAS.ventas);
    const solicitud = await vi.waitFor(
      () => http.expectOne({ method: 'GET', url: ENDPOINTS_SESION.sesion }),
      { timeout: 25000 },
    );
    if (expiraEnUtc === null) {
      solicitud.flush(null, { status: 401, statusText: 'Unauthorized' });
    } else {
      solicitud.flush({ usuario: 'prueba', expiraEnUtc });
    }
    await navegacion;
    pagina.detectChanges();
  }

  /** Abre el reporte sin asignar roles ni permisos a la sesión de prueba. */
  async function abrirVentasConSesionVigente() {
    await abrirVentas(new Date(Date.now() + 600_000).toISOString());
    http
      .expectOne(
        (peticion) => peticion.method === 'GET' && peticion.url === ENDPOINTS_VENTAS.ventas,
      )
      .flush({ pagina: 1, tamano: 6, totalRegistros: 0, ventas: [] });
    pagina.detectChanges();
  }

  it('abre ventas con una sesión vigente sin rol ni permisos', async () => {
    await abrirVentasConSesionVigente();
    expect(router.url).toBe(RUTAS.ventas);
    expect(pagina.nativeElement.querySelector('main h1')?.textContent).toBe('Ventas');
  }, 30000);

  it('reutiliza la sesión activa al navegar de ventas a tarifas', async () => {
    await abrirVentasConSesionVigente();
    await router.navigateByUrl(RUTAS.tarifas);
    pagina.detectChanges();
    http.expectNone(ENDPOINTS_SESION.sesion);
    http.expectOne({ method: 'GET', url: ENDPOINTS_TARIFAS.vigente }).flush({
      idTarifa: 1,
      precioBase: 45000,
      kilosBase: 5,
      precioKiloExtra: 1000,
      volumenMaximo: 1,
      valorMaximo: 2000000,
      porcentajeIva: 0.19,
      recargos: [{ desde: 0, hasta: 2000000, tasa: 0.01 }],
    });
    pagina.detectChanges();
    expect(router.url).toBe(RUTAS.tarifas);
    expect(pagina.nativeElement.querySelector('main h1')?.textContent).toBe('Tarifas');
  }, 30000);

  it('lleva a ingreso si el servidor no reconoce la sesión al abrir ventas', async () => {
    await abrirVentas(null);
    expect(router.url).toBe(RUTAS.ingreso);
    expect(pagina.nativeElement.querySelector('input[autocomplete="username"]')).toBeTruthy();
  }, 30000);

  it('lleva a ingreso si el servidor devuelve una sesión vencida', async () => {
    await abrirVentas(new Date(Date.now() - 60_000).toISOString());
    expect(router.url).toBe(RUTAS.ingreso);
    expect(pagina.nativeElement.querySelector('input[autocomplete="username"]')).toBeTruthy();
  }, 30000);

  /** Escribe en el formulario visible y envía una sola solicitud de autenticación. */
  async function iniciarSesion() {
    await router.navigateByUrl(RUTAS.ingreso);
    pagina.detectChanges();
    const vista: HTMLElement = pagina.nativeElement;
    const formulario = vista.querySelector('form')!;
    const usuario = vista.querySelector<HTMLInputElement>('#usuario')!;
    const clave = vista.querySelector<HTMLInputElement>('#clave')!;
    usuario.value = '  operador  ';
    clave.value = ' clave de prueba ';
    for (const campo of [usuario, clave]) campo.dispatchEvent(new Event('input'));
    formulario.requestSubmit();
    pagina.detectChanges();
    return http.expectOne({ method: 'POST', url: ENDPOINTS_SESION.sesion });
  }

  it('marca el campo incompleto, lo enfoca y permite ver u ocultar la contraseña', async () => {
    await router.navigateByUrl(RUTAS.ingreso);
    pagina.detectChanges();
    const vista: HTMLElement = pagina.nativeElement;
    vista.querySelector('form')!.requestSubmit();
    pagina.detectChanges();
    expect(document.activeElement).toBe(vista.querySelector('#usuario'));
    expect(vista.querySelectorAll('input[aria-invalid=true]')).toHaveLength(2);
    const mostrar = vista.querySelector<HTMLButtonElement>('[aria-controls=clave]')!;
    mostrar.click();
    pagina.detectChanges();
    expect(vista.querySelector<HTMLInputElement>('#clave')!.type).toBe('text');
    mostrar.click();
    pagina.detectChanges();
    expect(vista.querySelector<HTMLInputElement>('#clave')!.type).toBe('password');
    http.expectNone(ENDPOINTS_SESION.sesion);
  });

  it('recorta solo el usuario y abre el cotizador aunque se pulse ingresar dos veces', async () => {
    const solicitud = await iniciarSesion();
    const vista: HTMLElement = pagina.nativeElement;
    expect(solicitud.request.body).toEqual({ usuario: 'operador', clave: ' clave de prueba ' });
    vista.querySelector('form')!.requestSubmit();
    http.expectNone(ENDPOINTS_SESION.sesion);
    solicitud.flush({
      usuario: 'operador',
      expiraEnUtc: new Date(Date.now() + 60000).toISOString(),
    });
    await vi.waitFor(() => expect(router.url).toBe(RUTAS.nuevoEnvio), { timeout: 20000 });
    pagina.detectChanges();
    http.expectOne(ENDPOINTS_ADMISION.ciudades).flush([]);
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush(null, { status: 404, statusText: 'Not Found' });
    expect(vista.querySelector('main h1')?.textContent).toContain('Nuevo envío');
  }, 30000);

  it.each([
    [401, 'Revisa tu usuario y contraseña'],
    [403, 'no reconoce el origen'],
    [400, 'No fue posible iniciar sesión'],
  ] as const)('explica el rechazo HTTP %i y permite volver a intentar', async (status, mensaje) => {
    const solicitud = await iniciarSesion();
    solicitud.flush(null, { status, statusText: 'Error' });
    pagina.detectChanges();
    expect(pagina.nativeElement.querySelector('form [role=alert]')?.textContent).toContain(mensaje);
    expect(pagina.nativeElement.querySelector('[type=submit]').disabled).toBe(false);
    expect(router.url).toBe(RUTAS.ingreso);
  });

  it('rechaza los datos de sesión incompletos aunque Seguridad responda 200', async () => {
    const solicitud = await iniciarSesion();
    solicitud.flush({ usuario: '  ', expiraEnUtc: new Date(Date.now() + 60000).toISOString() });
    pagina.detectChanges();
    expect(pagina.nativeElement.querySelector('form [role=alert]')?.textContent).toContain(
      'No pudimos recuperar tu sesión',
    );
    expect(router.url).toBe(RUTAS.ingreso);
  });

  it('presenta el error del servidor una sola vez y deja cerrar el modal', async () => {
    const solicitud = await iniciarSesion();
    solicitud.flush(null, { status: 503, statusText: 'Unavailable' });
    pagina.detectChanges();
    const vista: HTMLElement = pagina.nativeElement;
    expect(vista.querySelector('dialog[open] h2')?.textContent).toContain('Servicio no disponible');
    expect(vista.querySelector('form [role=alert]')).toBeNull();
    vista.querySelector<HTMLButtonElement>('dialog[open] button.principal')!.click();
    pagina.detectChanges();
    expect(vista.querySelector('dialog[open]')).toBeNull();
  });

  it('mantiene la cuenta tras fallar la salida y regresa al ingreso al reintentar', async () => {
    await abrirVentasConSesionVigente();
    const vista: HTMLElement = pagina.nativeElement;
    const perfil = vista.querySelector('details')!;
    perfil.open = true;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(perfil.open).toBe(false);
    expect(document.activeElement).toBe(perfil.querySelector('summary'));
    perfil.open = true;
    perfil.querySelector('button')!.click();
    pagina.detectChanges();
    const salir = vista.querySelector<HTMLButtonElement>('dialog footer button.principal')!;
    salir.click();
    pagina.detectChanges();
    const cancelar = new Event('cancel', { cancelable: true });
    salir.closest('dialog')!.dispatchEvent(cancelar);
    expect(cancelar.defaultPrevented).toBe(true);
    http
      .expectOne({ method: 'DELETE', url: ENDPOINTS_SESION.sesion })
      .flush(null, { status: 503, statusText: 'Unavailable' });
    pagina.detectChanges();
    expect(vista.querySelector('dialog [role=alert]')?.textContent).toContain('No se pudo cerrar');
    salir.click();
    http
      .expectOne({ method: 'DELETE', url: ENDPOINTS_SESION.sesion })
      .flush(null, { status: 204, statusText: 'No Content' });
    await vi.waitFor(() => expect(router.url).toBe(RUTAS.ingreso));
  }, 30000);
});
