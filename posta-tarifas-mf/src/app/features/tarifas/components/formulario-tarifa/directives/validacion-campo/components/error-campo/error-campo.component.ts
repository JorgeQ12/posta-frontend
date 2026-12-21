import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Muestra el mensaje de validación debajo de la entrada. */
@Component({
  selector: 'app-error-campo',
  templateUrl: './error-campo.component.html',
  styleUrl: './error-campo.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'error' },
})
export class ErrorCampoComponent {
  readonly texto = input.required<string>();
}
