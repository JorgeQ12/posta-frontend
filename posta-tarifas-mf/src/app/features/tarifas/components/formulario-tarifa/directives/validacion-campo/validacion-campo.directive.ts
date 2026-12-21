import {
  type AfterViewInit,
  type ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  type OnChanges,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NgControl } from '@angular/forms';
import { ErrorCampoComponent } from './components/error-campo/error-campo.component';

/** El mensaje se sitúa debajo del conjunto de cifra, símbolo y unidad. */
@Directive({ selector: 'div.entrada' })
export class EntradaDirective {
  readonly vista = inject(ViewContainerRef);
}

/** Sincroniza el mensaje de error con la edición, los límites vecinos y el intento de guardar. */
@Directive({ selector: 'input[appNumero][mensajeRequerido]' })
export class ValidacionCampoDirective implements AfterViewInit, OnChanges {
  readonly mensajeRequerido = input.required<string>();
  readonly mensajeFormato = input.required<string>();
  readonly mensajeInvalido = input('Revisa el valor ingresado.');
  readonly mensajeLimite = input<string>();
  readonly mensajeInmediato = input<string | null>(null);
  readonly limiteSuperado = input(false);

  private readonly campo = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private readonly vista = inject(EntradaDirective).vista;
  private readonly ngControl = inject(NgControl);
  private readonly destruccion = inject(DestroyRef);
  private aviso?: ComponentRef<ErrorCampoComponent>;
  private control: AbstractControl | null = null;

  /** Las marcas de campo visitado también cambian sin emitir un nuevo valor. */
  ngAfterViewInit(): void {
    this.control = this.ngControl.control;
    this.control?.events
      .pipe(takeUntilDestroyed(this.destruccion))
      .subscribe(() => this.actualizar());
    this.actualizar();
  }

  /** Actualiza las advertencias cuando se modifica otro límite del formulario. */
  ngOnChanges(): void {
    this.actualizar();
  }

  private mensaje(control: AbstractControl): string | null {
    if (control.disabled) {
      return null;
    }
    const inmediato = this.mensajeInmediato();
    if (inmediato) {
      return inmediato;
    }
    if (this.limiteSuperado() || control.hasError('max')) {
      return this.mensajeLimite() ?? this.mensajeInvalido();
    }
    if (!control.touched || !control.invalid) {
      return null;
    }
    if (control.hasError('decimalIncompleto')) {
      return 'Completa la cifra después de la coma.';
    }
    if (control.hasError('formato')) {
      return this.mensajeFormato();
    }
    return control.hasError('required') ? this.mensajeRequerido() : this.mensajeInvalido();
  }

  private actualizar(): void {
    if (!this.control) {
      return;
    }
    const texto = this.mensaje(this.control);
    if (texto) {
      if (!this.aviso) {
        this.aviso = this.vista.createComponent(ErrorCampoComponent);
        this.campo.classList.add('invalido');
      }
      this.aviso.setInput('texto', texto);
    } else if (this.aviso) {
      this.aviso.destroy();
      this.aviso = undefined;
      this.campo.classList.remove('invalido');
    }
  }
}
