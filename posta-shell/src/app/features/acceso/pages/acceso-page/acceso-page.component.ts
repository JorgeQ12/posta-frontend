import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LOGIN } from '../../../../core/microfrontends/catalogo/config/catalogo-mf.config';
import { ContenedorMfComponent } from '../../../../layout/components/contenedor-mf/contenedor-mf.component';

/** Carga Login desde la ruta pública antes de que haya una sesión. */
@Component({
  selector: 'posta-acceso-page',
  imports: [ContenedorMfComponent],
  templateUrl: './acceso-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccesoPageComponent {
  protected readonly login = LOGIN;
}
