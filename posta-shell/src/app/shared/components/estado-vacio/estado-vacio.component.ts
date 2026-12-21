import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Presenta un módulo que no pudo abrirse y permite reintentar el montaje. */
@Component({
  selector: 'posta-estado-vacio',
  templateUrl: './estado-vacio.component.html',
  styleUrl: './estado-vacio.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EstadoVacioComponent {
  readonly titulo = input.required<string>();
  readonly ilustracion = input.required<string>();
}
