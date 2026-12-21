import { Component, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideEye, LucideEyeOff } from '@lucide/angular';
import { ErrorIngreso } from '../../constants/ingreso.constants';

@Component({
  selector: 'app-formulario-ingreso',
  imports: [ReactiveFormsModule, LucideEye, LucideEyeOff],
  templateUrl: './formulario-ingreso.component.html',
  styleUrl: './formulario-ingreso.component.css',
})
export class FormularioIngresoComponent {
  protected readonly ErrorIngreso = ErrorIngreso;
  readonly error = input<ErrorIngreso | null>(null);
  readonly enviando = input(false);
  readonly ingresar = output<{ usuario: string; clave: string }>();
  protected readonly visible = signal(false);
  protected readonly formulario = inject(FormBuilder).nonNullable.group({
    usuario: ['', [Validators.required, Validators.pattern(/\S/)]],
    clave: ['', Validators.required],
  });

  /** Valida el formulario y emite las credenciales sin modificar la contraseña. */
  protected enviar() {
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid || this.enviando()) return;
    const { usuario, clave } = this.formulario.getRawValue();
    this.ingresar.emit({ usuario: usuario.trim(), clave });
  }
}
