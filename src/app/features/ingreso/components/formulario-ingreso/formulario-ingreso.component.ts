import { Component, ElementRef, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideEye, LucideEyeOff } from '@lucide/angular';

import type { Credenciales } from '../../../../core/models/sesion.model';
import { ICONOS } from '../../../../shared/config/iconos.config';
import {
  ContenedorCampoDirective,
  ValidacionCampoDirective,
} from '../../../../shared/directives/validacion-campo/validacion-campo.directive';
import { ErrorIngreso } from '../../enums/error-ingreso.enum';

@Component({
  selector: 'app-formulario-ingreso',
  imports: [
    ReactiveFormsModule,
    LucideEye,
    LucideEyeOff,
    ContenedorCampoDirective,
    ValidacionCampoDirective,
  ],
  templateUrl: './formulario-ingreso.component.html',
  styleUrl: './formulario-ingreso.component.css',
})
export class FormularioIngresoComponent {
  protected readonly iconos = ICONOS;
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly ErrorIngreso = ErrorIngreso;
  readonly error = input<ErrorIngreso | null>(null);
  readonly enviando = input(false);
  readonly ingresar = output<Credenciales>();
  protected readonly visible = signal(false);
  protected readonly formulario = inject(FormBuilder).nonNullable.group({
    usuario: ['', [Validators.required, Validators.pattern(/\S/)]],
    clave: ['', Validators.required],
  });

  /** Valida el formulario y emite las credenciales sin modificar la contraseña. */
  protected enviar() {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.elemento.nativeElement.querySelector<HTMLInputElement>('input.ng-invalid')?.focus();
      return;
    }
    const { usuario, clave } = this.formulario.getRawValue();
    this.ingresar.emit({ usuario: usuario.trim(), clave });
  }
}
