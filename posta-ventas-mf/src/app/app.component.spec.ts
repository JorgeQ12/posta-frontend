import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';
import { reporte } from './features/ventas/testing/ventas.fixture';

describe('AppComponent de Ventas', () => {
  it('abre el historial directamente en la entrada independiente', () => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('main > ventas-page')).not.toBeNull();
    const consulta = http.expectOne((peticion) => peticion.url === '/api/v1/reportes/ventas');
    expect(consulta.request.method).toBe('GET');
    consulta.flush(reporte);
    http.verify();
  });
});
