import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, RouterOutlet } from '@angular/router';
import { ResultadoModal, TipoModal } from 'posta-mf-contrato';
import { describe, expect, it } from 'vitest';
import { SesionService } from '../../core/autenticacion/services/sesion.service';
import { sesionVigente } from '../../core/autenticacion/testing/sesion.fixture';
import { ModalService } from '../../core/modales/services/modal.service';
import { ShellLayoutComponent } from './shell-layout.component';

describe('ShellLayoutComponent', () => {
  it('descarta avisos pendientes cuando se desactiva la página de negocio', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SesionService, useValue: { sesion: sesionVigente } },
      ],
    });
    const fixture = TestBed.createComponent(ShellLayoutComponent);
    fixture.detectChanges();
    const modales = TestBed.inject(ModalService);
    const resultado = modales.mostrar({ tipo: TipoModal.Error, estado: 503 });
    const salida = fixture.debugElement
      .query(By.directive(RouterOutlet))
      .injector.get(RouterOutlet);
    salida.deactivateEvents.emit({});
    expect(await resultado).toBe(ResultadoModal.Cerrado);
    expect(modales.visibles()).toHaveLength(0);
  });
});
