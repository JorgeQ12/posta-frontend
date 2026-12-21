import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CONTEXTO_SHELL } from './core/integracion-shell/tokens/contexto-shell.token';
import { TarifasPageComponent } from './features/tarifas/pages/tarifas-page/tarifas-page.component';

/** En el portal espera la activación. En ejecución independiente abre Tarifas de inmediato. */
@Component({
  selector: 'mf-tarifas',
  imports: [TarifasPageComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.independiente]': '!contexto',
  },
})
export class AppComponent {
  protected readonly contexto = inject(CONTEXTO_SHELL, { optional: true });
}
