import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Presenta el motivo por el que no hay una tarifa disponible y la acción de recuperación. */
@Component({
  selector: 'tarifas-estado-vacio',
  templateUrl: './estado-vacio.component.html',
  styleUrl: './estado-vacio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstadoVacioComponent {
  readonly titulo = input.required<string>();
  readonly ilustracion = input.required<string>();
}
