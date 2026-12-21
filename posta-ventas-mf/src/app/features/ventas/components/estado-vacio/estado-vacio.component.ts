import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Presenta una consulta vacía o fallida con la acción para continuar. */
@Component({
  selector: 'ventas-estado-vacio',
  templateUrl: './estado-vacio.component.html',
  styleUrl: './estado-vacio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstadoVacioComponent {
  readonly titulo = input.required<string>();
  readonly ilustracion = input.required<string>();
}
