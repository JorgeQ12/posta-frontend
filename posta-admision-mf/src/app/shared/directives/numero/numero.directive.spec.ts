import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { TipoNumero } from './enums/tipo-numero.enum';
import { NumeroDirective } from './numero.directive';

@Component({
  imports: [ReactiveFormsModule, NumeroDirective],
  template: '<input [appNumero]="tipo" [formControl]="campo">',
})
class CampoNumerico {
  tipo = TipoNumero.Medida;
  campo = new FormControl<string | number | null>(null);
}

describe('NumeroDirective', () => {
  function preparar(tipo: TipoNumero) {
    const vista = TestBed.createComponent(CampoNumerico);
    vista.componentInstance.tipo = tipo;
    vista.detectChanges();
    const entrada: HTMLInputElement = vista.nativeElement.querySelector('input');
    function escribir(texto: string) {
      entrada.value = texto;
      entrada.dispatchEvent(new Event('input'));
    }
    return { campo: vista.componentInstance.campo, entrada, escribir };
  }

  function pegar(entrada: HTMLInputElement, texto: string) {
    const evento = new Event('paste', { cancelable: true });
    Object.defineProperty(evento, 'clipboardData', { value: { getData: () => texto } });
    entrada.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
  }

  it('convierte pesos impresos y conserva el importe al pegar una fracción o exceder la precisión', () => {
    const { entrada, campo } = preparar(TipoNumero.Pesos);
    pegar(entrada, '$ 86.543,00 COP');
    expect(campo.value).toBe(86543);
    for (const valor of ['1.2.3', '1.540,01', '9007199254740992']) {
      entrada.select();
      pegar(entrada, valor);
      expect(campo.hasError('formato')).toBe(true);
      expect(entrada.value).toBe('86.543');
      expect(campo.value).toBe(86543);
    }
    campo.disable();
    expect(entrada.disabled).toBe(true);
    campo.enable();
    expect(entrada.disabled).toBe(false);
  });

  it('limita las medidas, normaliza una fracción y permite reemplazar la selección', () => {
    const { campo, entrada, escribir } = preparar(TipoNumero.Medida);
    escribir(',7');
    expect(campo.value).toBe('0,7');
    entrada.setSelectionRange(2, 3);
    pegar(entrada, '25');
    expect(campo.value).toBe('0,25');
    escribir('0,12345678901');
    expect(campo.hasError('formato')).toBe(true);
    expect(entrada.value).toBe('0,25');
    const letra = new InputEvent('beforeinput', { cancelable: true, data: 'a' });
    entrada.dispatchEvent(letra);
    expect(letra.defaultPrevented).toBe(true);
  });

  it('ajusta el cursor al reagrupar y extiende el borrado al dígito vecino', () => {
    const { entrada, campo } = preparar(TipoNumero.Pesos);
    entrada.value = '1234';
    entrada.setSelectionRange(1, 1);
    entrada.dispatchEvent(new InputEvent('input', { data: '1' }));
    expect(entrada.value).toBe('1.234');
    expect(entrada.selectionStart).toBe(2);
    entrada.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentBackward' }));
    expect([entrada.selectionStart, entrada.selectionEnd]).toEqual([0, 2]);
    entrada.setSelectionRange(1, 1);
    entrada.dispatchEvent(new InputEvent('beforeinput', { inputType: 'deleteContentForward' }));
    expect([entrada.selectionStart, entrada.selectionEnd]).toEqual([1, 3]);
    expect(campo.value).toBe(1234);
  });

  it('normaliza los decimales y bloquea medidas incompletas', () => {
    const { campo, escribir } = preparar(TipoNumero.Medida);
    escribir('2.');
    expect(campo.hasError('decimalIncompleto')).toBe(true);
    escribir('2.3');
    expect(campo.value).toBe('2,3');
    expect(campo.valid).toBe(true);
  });

  it('separa miles del entero y rechaza fracciones de peso', () => {
    const { campo, entrada, escribir } = preparar(TipoNumero.Pesos);
    escribir('12000');
    expect(campo.value).toBe(12000);
    expect(entrada.value).toBe('12.000');
    escribir('12.000,5');
    expect(campo.value).toBeNull();
    expect(campo.hasError('formato')).toBe(true);
  });
});
