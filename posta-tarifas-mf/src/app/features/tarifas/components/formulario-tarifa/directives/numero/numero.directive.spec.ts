import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { TipoNumero } from './enums/tipo-numero.enum';
import { NumeroDirective } from './numero.directive';

@Component({
  imports: [ReactiveFormsModule, NumeroDirective],
  template: '<input [appNumero]="tipo" [formControl]="control" />',
})
class CampoNumerico {
  tipo = TipoNumero.Decimal;
  readonly control = new FormControl<number | null>(null);
}

function crearCampo(tipo: TipoNumero) {
  const fixture = TestBed.createComponent(CampoNumerico);
  fixture.componentInstance.tipo = tipo;
  fixture.detectChanges();
  const campo: HTMLInputElement = fixture.nativeElement.querySelector('input');

  function escribir(texto: string) {
    campo.value = texto;
    campo.dispatchEvent(new InputEvent('input', { data: texto.at(-1) }));
  }

  function pegar(texto: string) {
    campo.select();
    const evento = new Event('paste', { cancelable: true });
    Object.defineProperty(evento, 'clipboardData', { value: { getData: () => texto } });
    campo.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
  }

  return { control: fixture.componentInstance.control, campo, escribir, pegar };
}

describe('NumeroDirective', () => {
  it('evita caracteres ajenos a la cifra sin alterar la selección', () => {
    const { campo, control } = crearCampo(TipoNumero.Decimal);
    control.setValue(12);
    campo.setSelectionRange(1, 2);
    const intento = new InputEvent('beforeinput', { cancelable: true, data: 'e' });
    campo.dispatchEvent(intento);
    expect(intento.defaultPrevented).toBe(true);
    expect(control.value).toBe(12);
    expect([campo.selectionStart, campo.selectionEnd]).toEqual([1, 2]);
    const valido = new InputEvent('beforeinput', { cancelable: true, data: '3' });
    campo.dispatchEvent(valido);
    expect(valido.defaultPrevented).toBe(false);
  });

  it.each([
    ['deleteContentBackward', 2, 0, 2],
    ['deleteContentForward', 1, 1, 3],
    ['deleteContentForward', 3, 3, 3],
  ] as const)(
    'selecciona el dígito vecino al usar %s en la posición %i',
    (inputType, posicion, inicio, fin) => {
      const { campo, control } = crearCampo(TipoNumero.Importe);
      control.setValue(1234);
      expect(campo.value).toBe('1.234');
      campo.setSelectionRange(posicion, posicion);
      campo.dispatchEvent(new InputEvent('beforeinput', { inputType }));
      expect([campo.selectionStart, campo.selectionEnd]).toEqual([inicio, fin]);
    },
  );

  it('espera un grupo de miles completo y rechaza decimales en pesos enteros', () => {
    const { campo, control, escribir } = crearCampo(TipoNumero.Pesos);
    for (const parcial of ['2.', '2.0', '2.01']) {
      escribir(parcial);
      expect(control.value).toBeNull();
      expect(control.hasError('formato')).toBe(true);
    }
    escribir('2.010');
    expect(control.value).toBe(2010);
    escribir('2.010,5');
    expect(control.value).toBeNull();
    expect(control.hasError('formato')).toBe(true);
    control.reset();
    expect(campo.value).toBe('');
    expect(control.valid).toBe(true);
  });

  it('respeta la selección al pegar y evita aceptar números sin precisión entera', () => {
    const { campo, control, pegar, escribir } = crearCampo(TipoNumero.Decimal);
    pegar(' 0.75 ');
    expect(control.value).toBe(0.75);
    escribir('9007199254740992');
    expect(control.value).toBe(0.75);
    expect(campo.value).toBe('0,75');
    expect(control.hasError('formato')).toBe(true);
    control.disable();
    expect(campo.disabled).toBe(true);
    control.enable();
    expect(campo.disabled).toBe(false);
  });

  it('conserva una coma pendiente hasta completar la magnitud decimal', () => {
    const { campo, control, escribir } = crearCampo(TipoNumero.Decimal);
    escribir('3.');
    expect(campo.value).toBe('3,');
    expect(control.value).toBeNull();
    expect(control.hasError('decimalIncompleto')).toBe(true);

    escribir('3,5');
    campo.dispatchEvent(new Event('blur'));
    expect(control.value).toBe(3.5);
    expect(control.valid).toBe(true);
    expect(control.touched).toBe(true);
  });

  it('agrupa miles sin desplazar el cursor respecto de los dígitos que lo siguen', () => {
    const { campo, control } = crearCampo(TipoNumero.Importe);
    campo.value = '12345';
    campo.setSelectionRange(2, 2);
    campo.dispatchEvent(new InputEvent('input', { data: '2' }));

    expect(control.value).toBe(12345);
    expect(campo.value).toBe('12.345');
    expect(campo.value.slice(campo.selectionStart!).replaceAll('.', '')).toBe('345');
  });

  it('acepta pesos impresos y conserva el último valor ante centavos no nulos', () => {
    const { pegar, campo, control } = crearCampo(TipoNumero.Pesos);
    pegar('$ 18.500,00 COP');
    expect(control.value).toBe(18500);

    pegar('$ 18.500,25 COP');
    expect(control.value).toBe(18500);
    expect(campo.value).toBe('18.500');
    expect(control.hasError('formato')).toBe(true);
  });

  it('admite centavos en un importe y rechaza los grupos de miles incompletos', () => {
    const { pegar, campo, control } = crearCampo(TipoNumero.Importe);
    pegar('$ 18.500,25 COP');
    expect(control.value).toBe(18500.25);
    pegar('15.25');
    expect(campo.value).toBe('18.500,25');
    expect(control.hasError('formato')).toBe(true);
  });
});
