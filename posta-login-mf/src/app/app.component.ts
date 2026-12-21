import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CONTEXTO_SHELL } from './core/integracion-shell/tokens/contexto-shell.token';
import { AccesoPageComponent } from './features/acceso/pages/acceso-page/acceso-page.component';

/** En el portal, espera la primera ruta del Shell antes de mostrar el formulario. */
@Component({
  selector: 'mf-login',
  imports: [AccesoPageComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly contexto = inject(CONTEXTO_SHELL, { optional: true });
}
