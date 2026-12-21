import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TipoModal } from 'posta-mf-contrato';
import { describe, expect, it } from 'vitest';
import { AppComponent } from './app.component';
import { CargaService } from './core/carga/services/carga.service';
import { ModalService } from './core/modales/services/modal.service';
import { prepararDialogo } from './shared/testing/dialogo.fixture';

describe('AppComponent del Shell', () => {
  it('reutiliza el indicador inicial y difiere los avisos mientras hay carga', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const contenedor = document.createElement('div');
    contenedor.innerHTML = '<dialog id="carga"></dialog>';
    const dialogo = prepararDialogo(contenedor);
    document.body.append(contenedor);
    try {
      const terminar = TestBed.inject(CargaService).iniciar();
      const modales = TestBed.inject(ModalService);
      const aviso = modales.mostrar({ tipo: TipoModal.Error, estado: 500 });
      const fixture = TestBed.createComponent(AppComponent);
      fixture.detectChanges();
      await fixture.whenStable();
      expect(dialogo.open).toBe(true);
      expect(fixture.nativeElement.querySelector('app-modal')).toBeNull();
      expect(modales.visibles()).toHaveLength(1);
      modales.cerrar();
      await aviso;
      terminar();
      fixture.detectChanges();
      await new Promise(requestAnimationFrame);
      expect(dialogo.open).toBe(false);
      fixture.destroy();
    } finally {
      contenedor.remove();
    }
  });
});
