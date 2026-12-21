import { Directive, ElementRef, forwardRef, inject, input } from '@angular/core';
import { ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, Validator } from '@angular/forms';
import { FORMATO } from '../../constants/formato.constants';
import { TipoNumero } from './enums/tipo-numero.enum';

const formatoImporte = new Intl.NumberFormat(FORMATO.idioma, {
  useGrouping: true,
  maximumFractionDigits: 20,
});
const formatoDecimal = new Intl.NumberFormat(FORMATO.idioma, {
  useGrouping: false,
  maximumFractionDigits: 20,
});
const borrarAtras = 'deleteContentBackward';
const borrarAdelante = 'deleteContentForward';

/** Lee importes colombianos completos sin convertir un decimal o un signo en otra cifra. */
function leerImporte(texto: string, entero: boolean) {
  const valor = texto
    .trim()
    .replace(/^\$\s*/, '')
    .replace(/\s+COP$/i, '');
  if (!/^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,\d+)?$/.test(valor)) return null;
  const [pesos, centavos] = valor.split(',');
  if (entero && centavos && !/^0{1,2}$/.test(centavos)) return null;
  return pesos.replaceAll('.', '') + (!entero && centavos ? ',' + centavos : '');
}

/** Mantiene el formato de pantalla separado del valor que reciben los formularios. */
@Directive({
  selector: 'input[appNumero]',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumeroDirective), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NumeroDirective), multi: true },
  ],
  host: {
    '(beforeinput)': 'antesDeEditar($event)',
    '(input)': 'escribir($event)',
    '(paste)': 'pegar($event)',
    '(blur)': 'salir()',
  },
})
export class NumeroDirective implements ControlValueAccessor, Validator {
  readonly tipo = input.required<TipoNumero>({ alias: 'appNumero' });
  private readonly campo = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private texto = '';
  private formatoInvalido = false;
  private milesIncompletos = false;
  private cambiar: (valor: number | string | null) => void = () => {};
  private tocar: () => void = () => {};
  private revalidar: () => void = () => {};

  /** Solo los importes monetarios muestran puntos de separación entre miles. */
  private get esMoneda() {
    return this.tipo() === TipoNumero.Pesos || this.tipo() === TipoNumero.Importe;
  }

  /** Presenta también los datos cargados al cambiar de unidad o abrir una tarifa. */
  writeValue(valor: number | string | null) {
    this.formatoInvalido = this.milesIncompletos = false;
    const formato = this.esMoneda ? formatoImporte : formatoDecimal;
    this.texto = typeof valor === 'number' ? formato.format(valor) : (valor ?? '');
    this.campo.value = this.texto;
  }

  /** Conecta la edición con el control reactivo de Angular. */
  registerOnChange(cambiar: (valor: number | string | null) => void) {
    this.cambiar = cambiar;
  }

  /** Registra la notificación de salida del campo. */
  registerOnTouched(tocar: () => void) {
    this.tocar = tocar;
  }

  /** Sincroniza el estado del campo con el formulario. */
  setDisabledState(deshabilitado: boolean) {
    this.campo.disabled = deshabilitado;
  }

  /** Notifica errores de formato sin borrar el último dato aceptado. */
  registerOnValidatorChange(revalidar: () => void) {
    this.revalidar = revalidar;
  }

  /** Distingue un decimal a medio escribir de un formato rechazado. */
  validate() {
    if (!this.formatoInvalido) return null;
    if (this.tipo() !== TipoNumero.Pesos && this.texto.endsWith(',')) {
      return { decimalIncompleto: true };
    }
    return { formato: true };
  }

  /** Muestra la validación al salir del campo. */
  salir() {
    this.tocar();
  }

  /** Al borrar junto a un separador de miles, elimina el dígito contiguo. */
  antesDeEditar(evento: InputEvent) {
    const inicio = this.campo.selectionStart ?? 0;
    const fin = this.campo.selectionEnd ?? inicio;
    if (evento.data && /[^0-9.,]/.test(evento.data)) {
      evento.preventDefault();
      return;
    }
    if (!this.esMoneda || this.milesIncompletos || inicio !== fin) return;
    if (evento.inputType === borrarAtras && this.texto[inicio - 1] === '.') {
      this.campo.setSelectionRange(inicio - 2, inicio);
    } else if (evento.inputType === borrarAdelante && this.texto[inicio] === '.') {
      this.campo.setSelectionRange(inicio, inicio + 2);
    }
  }

  /** Valida todo el texto pegado antes de reemplazar la selección. */
  pegar(evento: ClipboardEvent) {
    evento.preventDefault();
    const texto = evento.clipboardData?.getData('text/plain').trim() ?? '';
    const valor = this.esMoneda ? leerImporte(texto, this.tipo() === TipoNumero.Pesos) : texto;
    if (!valor || !/^\d+(?:[.,]\d+)?$/.test(valor)) {
      this.rechazar();
      return;
    }
    const inicio = this.campo.selectionStart ?? 0;
    this.campo.setRangeText(valor, inicio, this.campo.selectionEnd ?? inicio, 'end');
    this.milesIncompletos = false;
    this.escribir();
  }

  /** Agrupa la parte entera del importe sin perder la coma ni los ceros que se están escribiendo. */
  escribir(evento?: Event) {
    const entero = this.tipo() === TipoNumero.Pesos;
    const medida = this.tipo() === TipoNumero.Medida;
    const original = this.campo.value;
    const cursor = this.campo.selectionStart ?? original.length;
    const insercion = evento instanceof InputEvent ? evento.data : null;
    const agrupacionManual =
      this.esMoneda &&
      (insercion?.includes('.') ||
        this.milesIncompletos ||
        (evento && !(evento instanceof InputEvent)));
    this.milesIncompletos = !!agrupacionManual && /^\d{1,3}(?:\.\d{3})*\.\d{0,2}$/.test(original);
    if (this.milesIncompletos || (entero && /^\d[\d.]*,\d*$/.test(original))) {
      // La cifra parcial sigue visible, pero nunca se cotiza mientras sea ambigua.
      this.texto = original;
      this.formatoInvalido = true;
      this.cambiar(null);
      return;
    }
    let valor = this.esMoneda ? original.replaceAll('.', '') : original.replace('.', ',');
    if (agrupacionManual && original && leerImporte(original, entero) === null) {
      this.rechazar(cursor - (insercion?.length ?? 0));
      return;
    }
    valor = valor.replace(/^,/, '0,');
    if (
      !(entero ? /^\d*$/.test(valor) : /^\d*(?:,\d*)?$/.test(valor)) ||
      (medida && (valor.length > 12 || (valor.split(',')[1]?.length ?? 0) > 10)) ||
      (valor && !Number.isSafeInteger(Number(valor.split(',')[0])))
    ) {
      this.rechazar(cursor - (insercion?.length ?? 0));
      return;
    }

    this.texto = this.esMoneda
      ? valor.replace(/^\d+/, (pesos) => formatoImporte.format(Number(pesos)))
      : valor;
    if (original !== this.texto) {
      const derecha = original.slice(cursor).replaceAll('.', '').length;
      let posicion = this.texto.length;
      if (this.esMoneda) {
        for (let faltan = derecha; faltan && posicion;) {
          if (this.texto[--posicion] !== '.') faltan--;
        }
      } else {
        posicion = cursor + this.texto.length - original.length;
      }
      this.campo.value = this.texto;
      this.campo.setSelectionRange(posicion, posicion);
    }
    this.formatoInvalido = valor.endsWith(',');
    const numero = valor && !this.formatoInvalido ? Number(valor.replace(',', '.')) : null;
    this.cambiar(medida ? valor : numero);
  }

  /** Conserva la edición anterior sin enviar un valor parcial al servidor. */
  private rechazar(posicion = this.campo.selectionStart ?? 0) {
    this.campo.value = this.texto;
    this.campo.setSelectionRange(Math.max(0, posicion), Math.max(0, posicion));
    this.formatoInvalido = true;
    this.revalidar();
  }
}
