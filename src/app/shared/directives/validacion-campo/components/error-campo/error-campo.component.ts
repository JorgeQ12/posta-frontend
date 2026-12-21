import { Component, input } from '@angular/core';
import { ErrorCampo } from '../../enums/error-campo.enum';
import type { AvisoCampo } from '../../models/aviso-campo.model';

/** Muestra el mensaje del campo o la ayuda común para el error detectado. */
@Component({
  selector: 'app-error-campo',
  templateUrl: './error-campo.component.html',
  styleUrl: './error-campo.component.css',
  host: { class: 'error', role: 'alert', '[attr.id]': 'id' },
})
export class ErrorCampoComponent {
  private static secuencia = 0;
  readonly id = `error-campo-${++ErrorCampoComponent.secuencia}`;
  protected readonly errores = ErrorCampo;
  readonly aviso = input.required<AvisoCampo>();
}
