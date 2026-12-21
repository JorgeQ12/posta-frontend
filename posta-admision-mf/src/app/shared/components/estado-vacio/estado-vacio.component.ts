import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Presenta una búsqueda sin resultados o una consulta sin datos y admite una acción para continuar. */
@Component({
  selector: 'app-estado-vacio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './estado-vacio.component.html',
  styleUrl: './estado-vacio.component.css',
})
export class EstadoVacioComponent {
  readonly ilustracion = input<string>();
  readonly titulo = input<string>();
}
