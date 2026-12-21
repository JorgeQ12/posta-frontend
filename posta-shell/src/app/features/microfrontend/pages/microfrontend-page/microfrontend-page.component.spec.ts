import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { PROTEGIDOS } from '../../../../core/microfrontends/catalogo/config/catalogo-mf.config';
import { prepararContenedor } from '../../../../layout/components/contenedor-mf/testing/contenedor-mf.fixture';
import { MicrofrontendPageComponent } from './microfrontend-page.component';

describe('MicrofrontendPageComponent', () => {
  it('delega la apertura y el bloqueo de salida al MF seleccionado', async () => {
    const { abrir, puedeSalir } = prepararContenedor();
    const fixture = TestBed.createComponent(MicrofrontendPageComponent);
    const [admision] = PROTEGIDOS;
    fixture.componentRef.setInput('mf', admision);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(abrir).toHaveBeenCalledExactlyOnceWith(expect.any(HTMLElement), admision, '/');
    puedeSalir.mockReturnValue(false);
    expect(fixture.componentInstance.puedeSalir()).toBe(false);
    puedeSalir.mockReturnValue(true);
    expect(fixture.componentInstance.puedeSalir()).toBe(true);
  });
});
