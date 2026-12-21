import { vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { ENDPOINTS_SESION } from './core/config/sesion.endpoints';
import { ENDPOINTS_VENTAS } from './features/ventas/config/ventas.endpoints';
import { ENDPOINTS_TARIFAS } from './features/tarifas/config/tarifas.endpoints';
import { routes } from './app.routes';
import { RUTAS } from './config/rutas.config';

describe('Navegación de Posta', () => {
  let pagina: ComponentFixture<AppComponent>;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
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
});
