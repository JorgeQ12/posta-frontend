import {
  type AfterViewInit,
  type ComponentRef,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  type OnChanges,
  Renderer2,
  ViewContainerRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type AbstractControl, NgControl } from '@angular/forms';
import { ErrorCampoComponent } from './components/error-campo/error-campo.component';
import { ErrorCampo } from './enums/error-campo.enum';
import type { AvisoCampo } from './models/aviso-campo.model';

/** Coloca el aviso después de la entrada completa, incluidos los iconos y las unidades. */
@Directive({ selector: '.entrada' })
export class ContenedorCampoDirective {
  readonly vista = inject(ViewContainerRef);
}

/** Lee el control reactivo del campo y mantiene vinculados el mensaje y la ayuda accesible. */
@Directive({
  selector: '[formControl], [formControlName]',
})
export class ValidacionCampoDirective implements AfterViewInit, OnChanges {
  private readonly ngControl = inject(NgControl);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly vista =
    inject(ContenedorCampoDirective, { optional: true })?.vista ?? inject(ViewContainerRef);
  private readonly renderer = inject(Renderer2);
  private readonly destruir = inject(DestroyRef);
  private campo?: HTMLElement;
  private ayuda: string | null = null;
  private mensaje?: ComponentRef<ErrorCampoComponent>;

  readonly mensajeRequerido = input<string>();
  readonly mensajeFormato = input<string>();
  readonly mensajeInvalido = input<string>();
  readonly mensajePegadoInvalido = input<string>();
  readonly mensajeLimite = input<string>();
  readonly mensajeInmediato = input<string | null>();
  readonly limiteSuperado = input(false);
  readonly omitirValidacion = input(false);

  /** Escucha también markAllAsTouched, que puede ocurrir sin cambiar el valor. */
  ngAfterViewInit() {
    // Un control compuesto puede identificar el elemento que recibe el foco.
    const host = this.host.nativeElement;
    this.campo = host.querySelector<HTMLElement>('[data-control]') ?? host;
    this.ayuda = this.campo.getAttribute('aria-describedby');
    this.ngControl.control?.events
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe(() => this.actualizar());
    this.destruir.onDestroy(() => this.mensaje?.destroy());
    this.actualizar();
  }

  /** Recalcula el aviso si cambia un límite o un dato relacionado con otro campo. */
  ngOnChanges() {
    if (this.campo) this.actualizar();
  }

  /** Muestra los límites al superarlos y los demás errores al salir del campo o enviar. */
  private obtenerAviso(control: AbstractControl): AvisoCampo | null {
    if (control.disabled) return null;
    const inmediato = this.mensajeInmediato();
    if (inmediato) return { tipo: ErrorCampo.Invalido, texto: inmediato };
    if (this.omitirValidacion()) return null;
    if (this.limiteSuperado() || control.hasError('max') || control.hasError('maxlength')) {
      return { tipo: ErrorCampo.Limite, texto: this.mensajeLimite() ?? this.mensajeInvalido() };
    }
    if (!control.touched || !control.invalid) return null;
    if (control.hasError('pegadoInvalido')) {
      return { tipo: ErrorCampo.PegadoInvalido, texto: this.mensajePegadoInvalido() };
    }
    if (control.hasError('decimalIncompleto')) return { tipo: ErrorCampo.DecimalIncompleto };
    if (control.hasError('formato')) {
      return { tipo: ErrorCampo.Formato, texto: this.mensajeFormato() };
    }
    if (control.hasError('required')) {
      return {
        tipo: ErrorCampo.Requerido,
        texto: this.mensajeRequerido() ?? this.mensajeInvalido(),
      };
    }
    return { tipo: ErrorCampo.Invalido, texto: this.mensajeInvalido() };
  }

  /** Crea un único mensaje por campo y recupera la ayuda original al corregir el valor. */
  private actualizar() {
    const control = this.ngControl.control;
    if (!control || !this.campo) return;
    const aviso = this.obtenerAviso(control);
    if (aviso) {
      if (!this.mensaje) {
        this.mensaje = this.vista.createComponent(ErrorCampoComponent);
        this.renderer.setAttribute(this.campo, 'aria-invalid', 'true');
        this.renderer.setAttribute(this.campo, 'aria-describedby', this.mensaje.instance.id);
      }
      this.mensaje.setInput('aviso', aviso);
    } else if (this.mensaje) {
      this.mensaje.destroy();
      this.mensaje = undefined;
      this.renderer.removeAttribute(this.campo, 'aria-invalid');
      if (this.ayuda) this.renderer.setAttribute(this.campo, 'aria-describedby', this.ayuda);
      else this.renderer.removeAttribute(this.campo, 'aria-describedby');
    }
  }
}
