import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import type { ContextoShell } from 'posta-mf-contrato';
import { expect, it, vi } from 'vitest';
import { AppComponent } from './app.component';
import { CONTEXTO_SHELL } from './core/integracion-shell/tokens/contexto-shell.token';
import { ENDPOINTS_ADMISION } from './features/nuevo-envio/config/endpoints-admision.config';
import { NuevoEnvioPageComponent } from './features/nuevo-envio/pages/nuevo-envio-page/nuevo-envio-page.component';

it('AppComponent inicia las consultas al activarse y respeta el bloqueo de salida de la página', () => {
  const contexto = signal<ContextoShell | null>(null);
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      { provide: CONTEXTO_SHELL, useValue: contexto.asReadonly() },
    ],
  });
  const vista = TestBed.createComponent(AppComponent);
  const red = TestBed.inject(HttpTestingController);
  vista.detectChanges();
  red.expectNone(() => true);
  expect(vista.componentInstance.puedeSalir()).toBe(true);

  contexto.set({
    mf: { id: 'posta-admision-mf' },
    rutaBase: '/nuevo-envio',
    rutaActual: '/nuevo-envio',
  });
  vista.detectChanges();
  red.expectOne(ENDPOINTS_ADMISION.ciudades);
  red.expectOne(ENDPOINTS_ADMISION.vigente);
  const pagina = vista.debugElement
    .query(By.directive(NuevoEnvioPageComponent))
    .injector.get(NuevoEnvioPageComponent);
  vi.spyOn(pagina, 'guardando').mockReturnValue(true);
  expect(vista.componentInstance.puedeSalir()).toBe(false);
  vista.destroy();
  red.verify();
});
