import { ChangeDetectionStrategy, Component, input, viewChild } from '@angular/core';
import type { DefinicionMf } from '../../../../core/microfrontends/models/definicion-mf.model';
import { ContenedorMfComponent } from '../../../../layout/components/contenedor-mf/contenedor-mf.component';

/** Aloja el remoto que el router seleccionó del catálogo protegido. */
@Component({
  selector: 'posta-microfrontend-page',
  imports: [ContenedorMfComponent],
  templateUrl: './microfrontend-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MicrofrontendPageComponent {
  readonly mf = input.required<DefinicionMf>();
  private readonly contenedor = viewChild(ContenedorMfComponent);

  /** Permite salir durante la descarga y respeta el bloqueo de una venta en curso. */
  puedeSalir() {
    return this.contenedor()?.puedeSalir() ?? true;
  }
}
