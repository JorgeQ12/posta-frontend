import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ValidacionCampoDirective } from '../validacion-campo/validacion-campo.directive';
import { TipoNumero } from './enums/tipo-numero.enum';
import { NumeroDirective } from './numero.directive';

@Component({
  imports: [ReactiveFormsModule, NumeroDirective, ValidacionCampoDirective],
  template: '<input [formControl]="valor" [appNumero]="tipo" aria-describedby="ayuda" />',
})
class CampoNumerico {
  tipo = TipoNumero.Pesos;
  readonly valor = new FormControl<number | string | null>(null, Validators.required);
}

describe('Captura de importes y medidas', () => {
  let vista: ComponentFixture<CampoNumerico>;
  let campo: HTMLInputElement;
  let control: CampoNumerico['valor'];

  /** Monta las directivas sobre el mismo control reactivo que recibe los valores editados. */
  function preparar(tipo: TipoNumero) {
    vista = TestBed.createComponent(CampoNumerico);
    vista.componentInstance.tipo = tipo;
    control = vista.componentInstance.valor;
    vista.detectChanges();
    campo = vista.nativeElement.querySelector('input');
  }

  /** Reproduce la edición, incluida la posición del cursor antes de aplicar el formato. */
  function escribir(texto: string, cursor = texto.length) {
    campo.value = texto;
    campo.setSelectionRange(cursor, cursor);
    campo.dispatchEvent(new InputEvent('input', { data: texto }));
    vista.detectChanges();
  }

  /** Pega el importe sobre la selección sin depender del portapapeles del equipo. */
  function pegar(texto: string) {
    const evento = new Event('paste', { cancelable: true });
    Object.defineProperty(evento, 'clipboardData', { value: { getData: () => texto } });
    campo.dispatchEvent(evento);
    vista.detectChanges();
    expect(evento.defaultPrevented).toBe(true);
  }

  it('muestra el error al salir y devuelve la descripción original en cuanto se corrige', () => {
    preparar(TipoNumero.Pesos);
    expect(campo.hasAttribute('aria-invalid')).toBe(false);
    campo.dispatchEvent(new Event('blur'));
    vista.detectChanges();
    const aviso = vista.nativeElement.querySelector('[role="alert"]');
    expect(aviso.textContent).toContain('Completa este campo');
    expect(campo.getAttribute('aria-describedby')).toBe(aviso.id);
    escribir('1234567', 3);
    expect(campo.value).toBe('1.234.567');
    expect(campo.selectionStart).toBe(4);
    expect(control.value).toBe(1234567);
    expect(campo.getAttribute('aria-describedby')).toBe('ayuda');
    expect(vista.nativeElement.querySelector('[role="alert"]')).toBeNull();
  });

  it('deja el valor vacío mientras se completa una agrupación de miles', () => {
    preparar(TipoNumero.Pesos);
    escribir('12.34');
    expect(control.value).toBeNull();
    expect(control.hasError('formato')).toBe(true);
    escribir('12.345');
    expect(control.value).toBe(12345);
    expect(control.valid).toBe(true);
    escribir('12.345,5');
    expect(control.value).toBeNull();
    expect(control.hasError('formato')).toBe(true);
  });

  it.each([
    [TipoNumero.Pesos, '$ 1.250.000,00 COP', '1.250.000', 1250000],
    [TipoNumero.Importe, ' $ 12.000,50 ', '12.000,50', 12000.5],
    [TipoNumero.Decimal, '19.5', '19,5', 19.5],
    [TipoNumero.Medida, '0,045', '0,045', '0,045'],
  ] as const)('admite la entrada %s con formato %s', (tipo, texto, visible, valor) => {
    preparar(tipo);
    pegar(texto);
    expect(campo.value).toBe(visible);
    expect(control.value).toBe(valor);
  });

  it.each(['$1.00.000', '8.000,01', '-500', '1e4', '9007199254740992', ''])(
    'conserva el importe anterior y exige corregir el pegado de «%s»',
    (texto) => {
      preparar(TipoNumero.Pesos);
      control.setValue(50000);
      campo.select();
      pegar(texto);
      expect(campo.value).toBe('50.000');
      expect(control.value).toBe(50000);
      expect(control.hasError('formato')).toBe(true);
      campo.select();
      pegar('70000');
      expect(control.value).toBe(70000);
      expect(control.valid).toBe(true);
    },
  );

  it('distingue una coma pendiente de una medida completa y rechaza el exceso de precisión', () => {
    preparar(TipoNumero.Medida);
    escribir('.');
    expect(campo.value).toBe('0,');
    expect(control.hasError('decimalIncompleto')).toBe(true);
    escribir('0.1234567890');
    expect(control.value).toBe('0,1234567890');
    escribir('0.12345678901');
    expect(control.invalid).toBe(true);
    expect(campo.value).toBe('0,1234567890');
    control.reset();
    expect(campo.value).toBe('');
    expect(control.hasError('formato')).toBe(false);
  });

  it('al borrar junto al separador selecciona el dígito contiguo y respeta la selección manual', () => {
    preparar(TipoNumero.Pesos);
    control.setValue(1234);
    campo.setSelectionRange(2, 2);
    campo.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentBackward' }));
    expect([campo.selectionStart, campo.selectionEnd]).toEqual([0, 2]);
    campo.setSelectionRange(1, 1);
    campo.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentForward' }));
    expect([campo.selectionStart, campo.selectionEnd]).toEqual([1, 3]);
    pegar('9');
    expect(control.value).toBe(1934);
  });

  it('impide letras y sincroniza el bloqueo con el formulario', () => {
    preparar(TipoNumero.Decimal);
    const evento = new InputEvent('beforeinput', { data: 'e', cancelable: true });
    campo.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
    control.disable();
    expect(campo.disabled).toBe(true);
    control.enable();
    expect(campo.disabled).toBe(false);
  });
});
