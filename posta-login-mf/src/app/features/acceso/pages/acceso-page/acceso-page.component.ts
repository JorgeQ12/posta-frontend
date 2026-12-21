import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { type Credenciales, ResultadoIngreso } from 'posta-mf-contrato';
import { ACCESO } from '../../../../core/integracion-shell/tokens/acceso.token';
import { FormularioIngresoComponent } from '../../components/formulario-ingreso/formulario-ingreso.component';

/** Coordina el ingreso y evita repetir el aviso que ya mostró el Shell. */
@Component({
  selector: 'posta-acceso',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormularioIngresoComponent],
  templateUrl: './acceso-page.component.html',
  styleUrl: './acceso-page.component.css',
})
export class AccesoPageComponent {
  protected readonly acceso = inject(ACCESO, { optional: true });
  private readonly ciclo = inject(DestroyRef);
  readonly ruta = input.required<string>();
  protected readonly enviando = signal(false);
  protected readonly error = linkedSignal<string | null>(() =>
    new URL(this.ruta(), document.baseURI).searchParams.has('expirada')
      ? 'Tu sesión expiró. Ingresa de nuevo.'
      : null,
  );

  protected async ingresar(datos: Credenciales) {
    if (!this.acceso || this.enviando()) return;
    this.enviando.set(true);
    this.error.set(null);
    let resultado: ResultadoIngreso;
    try {
      resultado = await this.acceso.ingresar(datos);
    } catch {
      resultado = ResultadoIngreso.Error;
    }
    if (this.ciclo.destroyed) return;
    this.enviando.set(false);
    switch (resultado) {
      case ResultadoIngreso.Credenciales:
        this.error.set('Revisa tu usuario y contraseña.');
        break;
      case ResultadoIngreso.Origen:
        this.error.set('El servidor no reconoce el origen de la aplicación.');
        break;
      case ResultadoIngreso.Incompleta:
        this.error.set('No pudimos recuperar tu sesión. Inténtalo de nuevo.');
        break;
      case ResultadoIngreso.Error:
        this.error.set('No fue posible iniciar sesión. Inténtalo de nuevo.');
        break;
    }
  }
}
