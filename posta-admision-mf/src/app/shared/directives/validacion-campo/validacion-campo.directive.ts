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
import { ErrorCampo } from './enums/error-campo.enum';

/** Punto de inserción tras el conjunto de campo, icono y unidad de medida. */
@Directive({ selector: '.entrada' })
export class ContenedorCampoDirective {
  readonly vista = inject(ViewContainerRef);
}

/** Vincula el primer problema del control a su campo nativo o al botón del selector. */
@Directive({ selector: '[formControl]' })
export class ValidacionCampoDirective implements AfterViewInit, OnChanges {
  private readonly fin = inject(DestroyRef);
  private readonly enlace = inject(NgControl);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly vista = inject(ContenedorCampoDirective).vista;
  private campo?: HTMLElement;
  private mensaje?: ComponentRef<ErrorCampoComponent>;

  readonly mensajeRequerido = input<string>();
  readonly mensajeFormato = input<string>();
  readonly mensajeInvalido = input<string>();
  readonly mensajePegadoInvalido = input<string>();
  readonly mensajeLimite = input<string>();
  readonly mensajeInmediato = input<string | null>();
  readonly limiteSuperado = input(false);
  readonly omitirValidacion = input(false);

  /** Observa también los intentos de envío que marcan controles como visitados. */
  ngAfterViewInit(): void {
    this.campo = this.host.querySelector<HTMLElement>('[data-control]') ?? this.host;
    this.enlace.control?.events
      .pipe(takeUntilDestroyed(this.fin))
      .subscribe(() => this.actualizar());
    this.fin.onDestroy(() => this.mensaje?.destroy());
    this.actualizar();
  }

  /** Actualiza los límites y el bloqueo aunque el usuario no haya editado el valor. */
  ngOnChanges(): void {
    if (this.campo) {
      this.actualizar();
    }
  }

  private aviso(control: AbstractControl) {
    if (control.disabled) {
      return null;
    }
    const inmediato = this.mensajeInmediato();
    if (inmediato) {
      return { tipo: ErrorCampo.Invalido, texto: inmediato };
    }
    if (this.omitirValidacion()) {
      return null;
    }
    if (this.limiteSuperado() || control.hasError('maxlength')) {
      return { tipo: ErrorCampo.Limite, texto: this.mensajeLimite() ?? this.mensajeInvalido() };
    }
    if (!control.touched || !control.invalid) {
      return null;
    }
    if (control.hasError(ErrorCampo.PegadoInvalido)) {
      return { tipo: ErrorCampo.PegadoInvalido, texto: this.mensajePegadoInvalido() };
    }
    if (control.hasError(ErrorCampo.DecimalIncompleto)) {
      return { tipo: ErrorCampo.DecimalIncompleto };
    }
    if (control.hasError(ErrorCampo.Formato)) {
      return { tipo: ErrorCampo.Formato, texto: this.mensajeFormato() };
    }
    if (control.hasError(ErrorCampo.Requerido)) {
      return {
        tipo: ErrorCampo.Requerido,
        texto: this.mensajeRequerido() ?? this.mensajeInvalido(),
      };
    }
    return { tipo: ErrorCampo.Invalido, texto: this.mensajeInvalido() };
  }

  private actualizar(): void {
    if (!this.campo || !this.enlace.control) {
      return;
    }
    const aviso = this.aviso(this.enlace.control);
    if (aviso) {
      this.mensaje ??= this.vista.createComponent(ErrorCampoComponent);
      this.mensaje.setInput('aviso', aviso);
      this.campo.classList.add('invalido');
    } else if (this.mensaje) {
      this.mensaje.destroy();
      this.mensaje = undefined;
      this.campo.classList.remove('invalido');
    }
  }
}
