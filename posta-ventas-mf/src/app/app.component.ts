import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CONTEXTO_SHELL } from './core/integracion-shell/tokens/contexto-shell.token';
import { VentasPageComponent } from './features/ventas/pages/ventas-page/ventas-page.component';

/** La entrada independiente muestra Ventas al arrancar. El montaje espera la activación. */
@Component({
  selector: 'mf-ventas',
  imports: [VentasPageComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly contexto = inject(CONTEXTO_SHELL, { optional: true });
}
