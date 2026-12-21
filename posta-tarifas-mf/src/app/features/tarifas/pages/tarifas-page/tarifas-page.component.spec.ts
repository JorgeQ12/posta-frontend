import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { appConfig } from '../../../../app.config';
import { TARIFA_VIGENTE } from '../../testing/tarifa.fixture';
import { TarifasPageComponent } from './tarifas-page.component';

describe('TarifasPageComponent', () => {
  const url = '/api/v1/tarifas/vigente';
  let http: HttpTestingController;
  let fixture: ComponentFixture<TarifasPageComponent>;
  let raiz: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TarifasPageComponent);
    raiz = fixture.nativeElement;
    fixture.detectChanges();
    raiz.querySelector('h1')!.scrollIntoView = vi.fn();
  });

  afterEach(() => http.verify());

  function pulsar(selector: string) {
    raiz.querySelector<HTMLButtonElement>(selector)!.click();
    fixture.detectChanges();
  }

  function guardarEdicion() {
    http.expectOne({ method: 'GET', url }).flush(TARIFA_VIGENTE);
    fixture.detectChanges();
    pulsar('footer .principal');
    expect(raiz.querySelector('h1')?.textContent).toBe('Editar tarifa');
    const precio = raiz.querySelector<HTMLInputElement>('#precio-base')!;
    precio.value = '12500';
    precio.dispatchEvent(new Event('input'));
    pulsar('button[type="submit"]');
    return http.expectOne({ method: 'PUT', url });
  }

  it('permite reintentar una consulta denegada desde el estado vacío', () => {
    http.expectOne(url).flush(null, { status: 403, statusText: 'Forbidden' });
    fixture.detectChanges();
    expect(raiz.querySelector('h2')?.textContent).toContain('No tienes acceso');
    pulsar('tarifas-estado-vacio button');
    expect(raiz.querySelector('tarifas-estado-vacio')).toBeNull();

    http.expectOne({ method: 'GET', url }).flush(TARIFA_VIGENTE);
    fixture.detectChanges();
    expect(raiz.querySelector('footer button')?.textContent).toContain('Editar tarifa');
  });

  it('suspende las acciones hasta confirmar la nueva versión y vuelve a consulta', () => {
    const envio = guardarEdicion();
    expect(envio.request.body).toEqual({ ...TARIFA_VIGENTE, precioBase: 12500 });
    expect(raiz.querySelectorAll('footer button:disabled')).toHaveLength(2);
    expect(raiz.querySelector('.confirmacion')).toBeNull();

    envio.flush({ ...envio.request.body, idTarifa: 8 });
    fixture.detectChanges();
    expect(raiz.querySelector('h1')?.textContent).toBe('Tarifas');
    expect(raiz.querySelector('.confirmacion')?.textContent).toContain('Tarifa guardada');
    expect(raiz.querySelector('form')?.textContent).toContain('12.500');
  });

  it('tras un conflicto ofrece recargar y sustituye el borrador con la nueva consulta', () => {
    guardarEdicion().flush(null, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(raiz.querySelector('footer button')?.textContent).toContain('Recargar tarifa');
    expect(raiz.querySelector('button[type="submit"]')).toBeNull();
    expect(raiz.querySelector<HTMLInputElement>('#precio-base')?.value).toBe('12.500');

    pulsar('footer .principal');
    const nueva = { ...TARIFA_VIGENTE, idTarifa: 8, precioBase: 9900 };
    http.expectOne({ method: 'GET', url }).flush(nueva);
    fixture.detectChanges();
    expect(raiz.querySelector('form')?.textContent).toContain('9.900');
    expect(raiz.querySelector('.confirmacion')).toBeNull();
  });

  it('si pierde los permisos solo permite cancelar y recupera la versión inicial', () => {
    guardarEdicion().flush(null, { status: 403, statusText: 'Forbidden' });
    fixture.detectChanges();
    expect(raiz.querySelector('button[type="submit"]')).toBeNull();
    expect(raiz.textContent).toContain('No tienes autorización para modificar');
    pulsar('footer .cancelar');
    expect(raiz.querySelector('form')?.textContent).toContain('8.500');
    expect(raiz.querySelector('#precio-base')).toBeNull();
  });
});
