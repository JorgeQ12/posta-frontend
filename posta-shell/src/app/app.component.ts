import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  inject,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LucideEraser, LucidePackage, LucideTriangleAlert } from '@lucide/angular';
import { TipoModal } from 'posta-mf-contrato';
import { CargaService } from './core/carga/services/carga.service';
import { ModalService } from './core/modales/services/modal.service';
import { ModalComponent } from './shared/components/modal/modal.component';
import { ICONOS } from './shared/config/iconos.config';

/** Presenta la ruta actual y los avisos globales de Posta. */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterOutlet,
    NgTemplateOutlet,
    ModalComponent,
    LucideEraser,
    LucidePackage,
    LucideTriangleAlert,
  ],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly modales = inject(ModalService);
  protected readonly carga = inject(CargaService);
  protected readonly iconos = ICONOS;
  protected readonly tipos = TipoModal;

  constructor() {
    // El mismo diálogo está disponible desde el inicio de la federación.
    const dialogo = inject(DOCUMENT).querySelector<HTMLDialogElement>('#carga')!;
    afterRenderEffect((alSalir) => {
      if (this.carga.activa()) {
        if (!dialogo.open) dialogo.showModal();
        return;
      }
      // El montaje y la primera consulta pueden empezar en el mismo cuadro que termina la ruta.
      if (!dialogo.open) return;
      const cierre = requestAnimationFrame(() => {
        if (!this.carga.activa()) dialogo.close();
      });
      alSalir(() => cancelAnimationFrame(cierre));
    });
  }
}
