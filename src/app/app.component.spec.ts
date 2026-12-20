import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { ENDPOINTS_SESION } from './core/config/sesion.endpoints';
import { routes } from './app.routes';
import { RUTAS } from './config/rutas.config';

describe('Navegación de Posta', () => {
  it('lleva a ingreso si el servidor no reconoce la sesión al abrir ventas', async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    const pagina = TestBed.createComponent(AppComponent);
    const http = TestBed.inject(HttpTestingController);
    const router = TestBed.inject(Router);
    pagina.detectChanges();
    const navegacion = router.navigateByUrl(RUTAS.ventas);
    await vi.waitFor(
      () => {
        http
          .expectOne(ENDPOINTS_SESION.sesion)
          .flush(null, { status: 401, statusText: 'Unauthorized' });
      },
      { timeout: 25000 },
    );
    await navegacion;
    pagina.detectChanges();
    expect(router.url).toBe(RUTAS.ingreso);
    expect(pagina.nativeElement.querySelector('input[autocomplete="username"]')).toBeTruthy();
    http.verify();
  }, 30000);
});
