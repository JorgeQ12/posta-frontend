import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { describe, expect, it } from 'vitest';
import { TipoNumero } from '../numero/enums/tipo-numero.enum';
import { NumeroDirective } from '../numero/numero.directive';
import { EntradaDirective, ValidacionCampoDirective } from './validacion-campo.directive';

@Component({
  imports: [ReactiveFormsModule, NumeroDirective, EntradaDirective, ValidacionCampoDirective],
  template: `
    <div class="entrada">
      <input
        [formControl]="control"
        [appNumero]="tipo"
        [mensajeInmediato]="cruce()"
        [limiteSuperado]="excede()"
        mensajeLimite="Supera el máximo"
        mensajeRequerido="Ingresa el límite"
        mensajeFormato="Formato inválido"
      />
    </div>
  `,
})
class CampoConLimites {
  readonly control = new FormControl<number | null>(null, Validators.required);
  readonly tipo = TipoNumero.Decimal;
  readonly cruce = signal<string | null>(null);
  readonly excede = signal(false);
}

describe('ValidacionCampoDirective', () => {
  it('sustituye el error de formato por el de validación y prioriza el máximo', () => {
    const fixture = TestBed.createComponent(CampoConLimites);
    fixture.detectChanges();
    const control = fixture.componentInstance.control;
    control.markAsTouched();
    for (const [error, texto] of [
      [{ formato: true }, 'Formato inválido'],
      [{ min: true }, 'Revisa el valor ingresado.'],
      [{ max: true, formato: true }, 'Supera el máximo'],
    ] as const) {
      control.setErrors(error);
      fixture.detectChanges();
      expect(fixture.nativeElement.querySelector('app-error-campo')?.textContent).toContain(texto);
    }
  });

  it('muestra el error tras tocar el campo y lo retira cuando se corrige', () => {
    const fixture = TestBed.createComponent(CampoConLimites);
    const raiz: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    const campo = raiz.querySelector('input')!;
    expect(raiz.querySelector('app-error-campo')).toBeNull();

    campo.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
    expect(campo.classList.contains('invalido')).toBe(true);
    const aviso = raiz.querySelector('.entrada + app-error-campo');
    expect(aviso?.textContent).toContain('Ingresa el límite');

    campo.value = '1,';
    campo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(raiz.querySelector('app-error-campo')?.textContent).toContain('Completa la cifra');
    fixture.componentInstance.control.setValue(1.5);
    fixture.detectChanges();
    expect(campo.classList.contains('invalido')).toBe(false);
    expect(raiz.querySelector('app-error-campo')).toBeNull();
  });

  it('prioriza el cruce de rangos sin duplicar avisos y los retira al deshabilitar', () => {
    const fixture = TestBed.createComponent(CampoConLimites);
    const raiz: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    fixture.componentInstance.excede.set(true);
    fixture.detectChanges();
    const aviso = raiz.querySelector('app-error-campo');
    expect(aviso?.textContent).toContain('Supera el máximo');

    fixture.componentInstance.cruce.set('Rangos cruzados');
    fixture.detectChanges();
    expect(raiz.querySelectorAll('app-error-campo')).toHaveLength(1);
    expect(aviso?.textContent).toContain('Rangos cruzados');
    fixture.componentInstance.control.disable();
    fixture.detectChanges();
    expect(raiz.querySelector('app-error-campo')).toBeNull();
  });
});
