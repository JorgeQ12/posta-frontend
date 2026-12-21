import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { SesionService } from '../../../core/autenticacion/services/sesion.service';
import { sesionVigente } from '../../../core/autenticacion/testing/sesion.fixture';
import { PROTEGIDOS } from '../../../core/microfrontends/catalogo/config/catalogo-mf.config';
import { ModalService } from '../../../core/modales/services/modal.service';
import { prepararDialogo } from '../../../shared/testing/dialogo.fixture';
import { BarraNavegacionComponent } from './barra-navegacion.component';

describe('BarraNavegacionComponent', () => {
  it('mantiene la confirmación después de un fallo de cierre y admite un reintento', async () => {
    const cerrar = vi
      .fn()
      .mockRejectedValueOnce(new Error('Sin conexión'))
      .mockResolvedValueOnce(undefined);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SesionService, useValue: { sesion: sesionVigente, cerrar } },
      ],
    });
    const fixture = TestBed.createComponent(BarraNavegacionComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.cuenta button').click();
    const plantilla = TestBed.inject(ModalService).plantilla()!;
    const vista = plantilla.createEmbeddedView({});
    const contenedor = document.createElement('div');
    contenedor.append(...vista.rootNodes);
    prepararDialogo(contenedor);
    try {
      vista.detectChanges();
      const confirmar = contenedor.querySelector<HTMLButtonElement>('button.principal')!;
      confirmar.click();
      confirmar.click();
      await Promise.resolve();
      vista.detectChanges();
      expect(cerrar).toHaveBeenCalledOnce();
      expect(contenedor.textContent).toContain('No se pudo cerrar la sesión');
      confirmar.click();
      await Promise.resolve();
      vista.detectChanges();
      expect(cerrar).toHaveBeenCalledTimes(2);
      expect(contenedor.querySelector('.error')).toBeNull();
    } finally {
      vista.destroy();
    }
  });

  it('muestra el menú protegido y solicita confirmación antes de cerrar sesión', () => {
    const cerrar = vi.fn();
    const cuenta = sesionVigente();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SesionService, useValue: { sesion: () => cuenta, cerrar } },
      ],
    });
    const fixture = TestBed.createComponent(BarraNavegacionComponent);
    fixture.detectChanges();
    const raiz: HTMLElement = fixture.nativeElement;
    expect([...raiz.querySelectorAll('nav a')].map((a) => a.getAttribute('href'))).toEqual(
      PROTEGIDOS.map((mf) => mf.rutaBase),
    );
    expect(raiz.querySelector('.iniciales')?.textContent).toBe('EJ');
    const perfil = raiz.querySelector('details')!;
    perfil.open = true;
    perfil.querySelector('button')!.click();
    expect(perfil.open).toBe(false);
    expect(TestBed.inject(ModalService).plantilla()).not.toBeNull();
    expect(cerrar).not.toHaveBeenCalled();
  });
});
