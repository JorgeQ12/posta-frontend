import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ContextoShell } from 'posta-mf-contrato';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';
import { CONTEXTO_SHELL } from './core/integracion-shell/tokens/contexto-shell.token';

describe('AppComponent', () => {
  const url = '/api/v1/tarifas/vigente';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClient(), provideHttpClientTesting()],
    });
  });

  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('abre la consulta independiente de inmediato y la cancela al destruir la raíz', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.classList.contains('independiente')).toBe(true);
    const lectura = TestBed.inject(HttpTestingController).expectOne({ method: 'GET', url });
    fixture.destroy();
    expect(lectura.cancelled).toBe(true);
  });

  it('espera la activación del Shell y conserva la consulta al cambiar de ruta', () => {
    const contexto = signal<ContextoShell | null>(null);
    TestBed.configureTestingModule({
      providers: [{ provide: CONTEXTO_SHELL, useValue: contexto.asReadonly() }],
    });
    const fixture = TestBed.createComponent(AppComponent);
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectNone(url);
    expect(fixture.nativeElement.classList.contains('independiente')).toBe(false);

    const visita = { mf: { id: 'posta-tarifas-mf' }, rutaBase: '/tarifas', rutaActual: '/tarifas' };
    contexto.set(visita);
    fixture.detectChanges();
    const lectura = http.expectOne({ method: 'GET', url });
    contexto.set({ ...visita, rutaActual: '/tarifas?origen=menu' });
    fixture.detectChanges();
    expect(lectura.cancelled).toBe(false);
    http.expectNone(url);
    fixture.destroy();
  });
});
