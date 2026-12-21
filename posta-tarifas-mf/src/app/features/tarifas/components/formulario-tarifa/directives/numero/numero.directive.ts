import { Directive, ElementRef, forwardRef, inject, input } from '@angular/core';
import {
  type ControlValueAccessor,
  NG_VALIDATORS,
  NG_VALUE_ACCESSOR,
  type ValidationErrors,
  type Validator,
} from '@angular/forms';
import { FORMATO } from '../../../../../../shared/constants/formato.constants';
import { TipoNumero } from './enums/tipo-numero.enum';

const MONEDA = new Intl.NumberFormat(FORMATO.idioma, {
  useGrouping: true,
  maximumFractionDigits: 20,
});
const DECIMAL = new Intl.NumberFormat(FORMATO.idioma, {
  useGrouping: false,
  maximumFractionDigits: 20,
});

/** Admite importes colombianos impresos y descarta los centavos en cero de los pesos enteros. */
function importeCompleto(texto: string, soloPesos: boolean): string | null {
  const importe = texto.replace(/^\$\s*/, '').replace(/\s+COP$/i, '');
  if (!/^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,\d+)?$/.test(importe)) {
    return null;
  }
  const [pesos = '', fraccion] = importe.split(',');
  if (soloPesos && fraccion && !/^0{1,2}$/.test(fraccion)) {
    return null;
  }
  return pesos.replaceAll('.', '') + (fraccion && !soloPesos ? `,${fraccion}` : '');
}

/** Conserva los dígitos a la derecha del cursor al añadir o quitar separadores de miles. */
function cursorAgrupado(original: string, agrupado: string, cursor: number): number {
  let restantes = original.slice(cursor).replaceAll('.', '').length;
  let posicion = agrupado.length;
  while (posicion > 0 && restantes > 0) {
    posicion--;
    if (agrupado[posicion] !== '.') {
      restantes--;
    }
  }
  return posicion;
}

/** Mantiene el texto en edición y solo entrega al formulario números completos o un valor nulo. */
@Directive({
  selector: 'input[appNumero]',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumeroDirective), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => NumeroDirective), multi: true },
  ],
  host: {
    '(beforeinput)': 'preparar($event)',
    '(input)': 'procesar($event)',
    '(paste)': 'pegar($event)',
    '(blur)': 'tocar()',
  },
})
export class NumeroDirective implements ControlValueAccessor, Validator {
  readonly tipo = input.required<TipoNumero>({ alias: 'appNumero' });

  private readonly campo = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  private texto = '';
  private milesPendientes = false;
  private error: ValidationErrors | null = null;
  private cambiar: (valor: number | null) => void = () => {};
  private revalidar: () => void = () => {};
  protected tocar: () => void = () => {};

  private get esImporte(): boolean {
    return this.tipo() !== TipoNumero.Decimal;
  }

  /** Formatea la cifra cargada por el formulario y retira los errores de la edición anterior. */
  writeValue(valor: number | null): void {
    this.milesPendientes = false;
    this.error = null;
    const formato = this.esImporte ? MONEDA : DECIMAL;
    this.texto = valor === null ? '' : formato.format(valor);
    this.campo.value = this.texto;
  }

  /** Registra el receptor del valor numérico de Angular Forms. */
  registerOnChange(cambiar: (valor: number | null) => void): void {
    this.cambiar = cambiar;
  }

  /** Marca el control al dejar el campo, aunque no cambie la cifra. */
  registerOnTouched(tocar: () => void): void {
    this.tocar = tocar;
  }

  /** Sincroniza la disponibilidad del control nativo. */
  setDisabledState(deshabilitado: boolean): void {
    this.campo.disabled = deshabilitado;
  }

  /** Permite comunicar el rechazo de texto sin perder el valor que estaba aceptado. */
  registerOnValidatorChange(revalidar: () => void): void {
    this.revalidar = revalidar;
  }

  /** Distingue una coma decimal pendiente de los demás errores de formato. */
  validate(): ValidationErrors | null {
    return this.error;
  }

  /** Borrar junto a un punto debe eliminar también el dígito vecino. */
  protected preparar(evento: InputEvent): void {
    if (evento.data && /[^\d.,]/.test(evento.data)) {
      evento.preventDefault();
      return;
    }
    const cursor = this.campo.selectionStart;
    if (
      !this.esImporte ||
      this.milesPendientes ||
      cursor === null ||
      cursor !== this.campo.selectionEnd
    ) {
      return;
    }
    if (evento.inputType === 'deleteContentBackward' && this.texto[cursor - 1] === '.') {
      this.campo.setSelectionRange(cursor - 2, cursor);
    } else if (evento.inputType === 'deleteContentForward' && this.texto[cursor] === '.') {
      this.campo.setSelectionRange(cursor, cursor + 2);
    }
  }

  /** Rechaza el texto completo si el importe pegado alteraría el significado de la cifra. */
  protected pegar(evento: ClipboardEvent): void {
    evento.preventDefault();
    const texto = evento.clipboardData?.getData('text/plain').trim() ?? '';
    const contenido = this.esImporte
      ? importeCompleto(texto, this.tipo() === TipoNumero.Pesos)
      : texto;
    if (!contenido || !/^\d+(?:[,.]\d+)?$/.test(contenido)) {
      this.rechazar(this.campo.selectionStart ?? 0);
      return;
    }
    const inicio = this.campo.selectionStart ?? 0;
    this.campo.setRangeText(contenido, inicio, this.campo.selectionEnd ?? inicio, 'end');
    this.milesPendientes = false;
    this.procesar();
  }

  /** Permite completar un grupo de miles antes de interpretar el importe como número. */
  protected procesar(evento?: Event): void {
    const original = this.campo.value;
    const cursor = this.campo.selectionStart ?? original.length;
    const insercion = evento instanceof InputEvent ? evento.data : null;
    const entero = this.tipo() === TipoNumero.Pesos;
    const manual =
      this.esImporte &&
      (this.milesPendientes ||
        !!insercion?.includes('.') ||
        (evento !== undefined && !(evento instanceof InputEvent)));

    this.milesPendientes = manual && /^\d{1,3}(?:\.\d{3})*\.\d{0,2}$/.test(original);
    if (this.milesPendientes || (entero && /^\d[\d.]*,\d*$/.test(original))) {
      this.texto = original;
      this.error = { formato: true };
      this.cambiar(null);
      return;
    }

    const normalizado = this.esImporte ? original.replaceAll('.', '') : original.replace('.', ',');
    const cifra = normalizado.replace(/^,/, '0,');
    const patron = entero ? /^\d*$/ : /^\d*(?:,\d*)?$/;
    if (
      (manual && original && importeCompleto(original, entero) === null) ||
      !patron.test(cifra) ||
      !Number.isSafeInteger(Number(cifra.split(',')[0]))
    ) {
      this.rechazar(cursor - (insercion?.length ?? 0));
      return;
    }

    this.texto = this.esImporte
      ? cifra.replace(/^\d+/, (pesos) => MONEDA.format(Number(pesos)))
      : cifra;
    if (original !== this.texto) {
      const posicion = this.esImporte
        ? cursorAgrupado(original, this.texto, cursor)
        : cursor + this.texto.length - original.length;
      this.campo.value = this.texto;
      this.campo.setSelectionRange(posicion, posicion);
    }

    this.error = cifra.endsWith(',') ? { decimalIncompleto: true } : null;
    this.cambiar(cifra && !this.error ? Number(cifra.replace(',', '.')) : null);
  }

  private rechazar(cursor: number): void {
    const posicion = Math.max(0, cursor);
    this.campo.value = this.texto;
    this.campo.setSelectionRange(posicion, posicion);
    this.error = { formato: true };
    this.revalidar();
  }
}
