import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideEye, LucideEyeOff } from '@lucide/angular';
import type { Credenciales } from 'posta-mf-contrato';

/** Valida los campos y emite la cuenta recortando únicamente el nombre de usuario. */
@Component({
  selector: 'app-formulario-ingreso',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, LucideEye, LucideEyeOff],
  templateUrl: './formulario-ingreso.component.html',
  styleUrl: './formulario-ingreso.component.css',
})
export class FormularioIngresoComponent {
  private readonly raiz = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly disponible = input.required<boolean>();
  readonly enviando = input(false);
  readonly error = input<string | null>(null);
  readonly ingresar = output<Credenciales>();
  protected readonly visible = signal(false);
  protected readonly formulario = inject(FormBuilder).nonNullable.group({
    usuario: ['', [Validators.required, Validators.pattern(/\S/)]],
    clave: ['', Validators.required],
  });

  protected enviar() {
    if (!this.disponible() || this.enviando()) return;
    if (!this.formulario.valid) {
      this.formulario.markAllAsTouched();
      this.raiz.nativeElement.querySelector<HTMLInputElement>('input.ng-invalid')?.focus();
      return;
    }
    const { usuario, clave } = this.formulario.getRawValue();
    this.ingresar.emit({ usuario: usuario.trim(), clave });
  }
}
