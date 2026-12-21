import { Directive, ElementRef, forwardRef, inject, input } from '@angular/core';
import {
  type ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  type ValidationErrors,
  type Validator,
} from '@angular/forms';
import { FORMATO } from '../../constants/formato.constants';
import { TipoNumero } from './enums/tipo-numero.enum';

const pesos = new Intl.NumberFormat(FORMATO.idioma, { useGrouping: true });

function importeEntero(texto: string): string | null {
  const valor = texto.replace(/^\$\s*/, '').replace(/\s+COP$/i, '');
  if (!/^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,0{1,2})?$/.test(valor)) {
    return null;
  }
  return valor.split(',')[0].replaceAll('.', '');
}

/** Adapta la edición en formato colombiano a los valores del formulario sin perder la selección. */
@Directive({
  selector: 'input[appNumero]',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumeroDirective), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NumeroDirective), multi: true },
  ],
  host: {
    '(beforeinput)': 'antesDeEditar($event)',
    '(input)': 'editar($event)',
    '(paste)': 'pegar($event)',
    '(blur)': 'tocar()',
  },
})
export class NumeroDirective implements ControlValueAccessor, Validator {
  readonly tipo = input.required<TipoNumero>({ alias: 'appNumero' });
  private readonly campo = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private visible = '';
  private agrupacionPendiente = false;
  private error: ValidationErrors | null = null;
  private cambiar: (valor: number | string | null) => void = () => {};
  private revalidar = () => {};
  protected tocar = () => {};

  /** Restablece la máscara al cambiar unidades, restaurar un borrador o limpiar. */
  writeValue(valor: string | number | null): void {
    this.error = null;
    this.agrupacionPendiente = false;
    this.visible = typeof valor === 'number' ? pesos.format(valor) : (valor ?? '');
    this.campo.value = this.visible;
  }

  /** Informa cambios de kilos y dimensiones como texto y pesos como número. */
  registerOnChange(cambiar: (valor: number | string | null) => void): void {
    this.cambiar = cambiar;
  }

  /** Conecta la salida del campo con la validación por interacción. */
  registerOnTouched(tocar: () => void): void {
    this.tocar = tocar;
  }

  /** Aplica el bloqueo que solicite el formulario. */
  setDisabledState(deshabilitado: boolean): void {
    this.campo.disabled = deshabilitado;
  }

  /** Solicita validar aunque se haya rechazado una edición conservando el valor anterior. */
  registerOnValidatorChange(revalidar: () => void): void {
    this.revalidar = revalidar;
  }

  /** Un importe ambiguo o una cifra incompleta impiden cotizar. */
  validate(): ValidationErrors | null {
    return this.error;
  }

  protected antesDeEditar(evento: InputEvent): void {
    if (evento.data && /[^0-9.,]/.test(evento.data)) {
      evento.preventDefault();
      return;
    }
    const desde = this.campo.selectionStart ?? 0;
    if (
      this.tipo() !== TipoNumero.Pesos ||
      this.agrupacionPendiente ||
      desde !== this.campo.selectionEnd
    ) {
      return;
    }
    // Al borrar un separador automático se debe retirar el dígito contiguo.
    if (evento.inputType === 'deleteContentBackward' && this.visible[desde - 1] === '.') {
      this.campo.setSelectionRange(desde - 2, desde);
    } else if (evento.inputType === 'deleteContentForward' && this.visible[desde] === '.') {
      this.campo.setSelectionRange(desde, desde + 2);
    }
  }

  protected pegar(evento: ClipboardEvent): void {
    evento.preventDefault();
    const texto = evento.clipboardData?.getData('text/plain').trim() ?? '';
    const valor = this.tipo() === TipoNumero.Pesos ? importeEntero(texto) : texto;
    if (!valor || !/^\d+(?:[.,]\d+)?$/.test(valor)) {
      this.rechazar();
      return;
    }
    const desde = this.campo.selectionStart ?? 0;
    this.campo.setRangeText(valor, desde, this.campo.selectionEnd ?? desde, 'end');
    this.agrupacionPendiente = false;
    this.editar();
  }

  protected editar(evento?: Event): void {
    const texto = this.campo.value;
    const cursor = this.campo.selectionStart ?? texto.length;
    const insertado = evento instanceof InputEvent ? evento.data : null;
    const anterior = cursor - (insertado?.length ?? 0);
    if (this.tipo() === TipoNumero.Medida) {
      const valor = texto.replace('.', ',').replace(/^,/, '0,');
      if (valor.length > 12 || !/^\d*(?:,\d{0,10})?$/.test(valor)) {
        this.rechazar(anterior);
        return;
      }
      this.error = valor.endsWith(',') ? { decimalIncompleto: true } : null;
      this.mostrar(valor, cursor + valor.length - texto.length);
      this.cambiar(valor);
      return;
    }

    const manual =
      this.agrupacionPendiente ||
      insertado?.includes('.') ||
      (!!evento && !(evento instanceof InputEvent));
    this.agrupacionPendiente = !!manual && /^\d{1,3}(?:\.\d{3})*\.\d{0,2}$/.test(texto);
    if (this.agrupacionPendiente || /^\d[\d.]*,\d*$/.test(texto)) {
      this.visible = texto;
      this.error = { formato: true };
      this.cambiar(null);
      return;
    }
    const cifras = texto.replaceAll('.', '');
    if (
      (manual && texto && importeEntero(texto) === null) ||
      !/^\d*$/.test(cifras) ||
      !Number.isSafeInteger(Number(cifras))
    ) {
      this.rechazar(anterior);
      return;
    }

    const valor = cifras ? Number(cifras) : null;
    const formato = valor === null ? '' : pesos.format(valor);
    let derecha = texto.slice(cursor).replaceAll('.', '').length;
    let posicion = formato.length;
    while (derecha > 0 && posicion > 0) {
      if (formato[--posicion] !== '.') {
        derecha--;
      }
    }
    this.error = null;
    this.mostrar(formato, posicion);
    this.cambiar(valor);
  }

  private mostrar(texto: string, posicion: number): void {
    this.visible = texto;
    if (this.campo.value !== texto) {
      this.campo.value = texto;
      this.campo.setSelectionRange(posicion, posicion);
    }
  }

  private rechazar(posicion = this.campo.selectionStart ?? 0): void {
    this.mostrar(this.visible, Math.max(0, posicion));
    this.error = { formato: true };
    this.revalidar();
  }
}
