import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ErrorCampo } from '../../enums/error-campo.enum';

/** Muestra el mensaje de validación debajo de la entrada. */
@Component({
  selector: 'app-error-campo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './error-campo.component.html',
  styleUrl: './error-campo.component.css',
  host: { class: 'error' },
})
export class ErrorCampoComponent {
  readonly aviso = input.required<{ tipo: ErrorCampo; texto?: string }>();
  protected readonly errores = ErrorCampo;
}
