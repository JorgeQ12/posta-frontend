import { ChangeDetectionStrategy, Component, inject, viewChild } from '@angular/core';
import { CONTEXTO_SHELL } from './core/integracion-shell/tokens/contexto-shell.token';
import { NuevoEnvioPageComponent } from './features/nuevo-envio/pages/nuevo-envio-page/nuevo-envio-page.component';

/** El montaje espera el contexto de la visita antes de crear el formulario. */
@Component({
  selector: 'mf-admision',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NuevoEnvioPageComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly contexto = inject(CONTEXTO_SHELL, { optional: true });
  private readonly pagina = viewChild(NuevoEnvioPageComponent);

  /** Mantiene abierta la visita mientras el servidor asigna la guía. */
  puedeSalir(): boolean {
    return !this.pagina()?.guardando();
  }
}
