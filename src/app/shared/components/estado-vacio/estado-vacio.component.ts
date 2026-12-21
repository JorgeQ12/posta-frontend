import { Component, input } from '@angular/core';

/** Presenta un resultado vacío con el mensaje y la acción que aporta cada pantalla. */
@Component({
  selector: 'app-estado-vacio',
  templateUrl: './estado-vacio.component.html',
  styleUrl: './estado-vacio.component.css',
})
export class EstadoVacioComponent {
  readonly titulo = input<string>();
  readonly ilustracion = input<string>();
}
