import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LOGIN } from '../../../../core/microfrontends/catalogo/config/catalogo-mf.config';
import { prepararContenedor } from '../../../../layout/components/contenedor-mf/testing/contenedor-mf.fixture';
import { AccesoPageComponent } from './acceso-page.component';

describe('AccesoPageComponent', () => {
  it('abre la definición pública de Login sin consultar una cuenta', async () => {
    const { abrir } = prepararContenedor();
    const fixture = TestBed.createComponent(AccesoPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(abrir).toHaveBeenCalledExactlyOnceWith(expect.any(HTMLElement), LOGIN, '/');
  });
});
