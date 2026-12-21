import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { expect, it } from 'vitest';
import { ContenedorCampoDirective, ValidacionCampoDirective } from './validacion-campo.directive';

@Component({
  imports: [ReactiveFormsModule, ContenedorCampoDirective, ValidacionCampoDirective],
  template: `
    <div class="entrada">
      <input [formControl]="campo" mensajeRequerido="Escribe el peso." />
    </div>
  `,
})
class CampoObligatorio {
  campo = new FormControl('', Validators.required);
}

it('ValidacionCampoDirective muestra el error al interactuar y lo retira al corregir', () => {
  const vista = TestBed.createComponent(CampoObligatorio);
  vista.detectChanges();
  const raiz: HTMLElement = vista.nativeElement;
  const { campo } = vista.componentInstance;
  expect(raiz.querySelector('app-error-campo')).toBeNull();
  campo.markAsTouched();
  vista.detectChanges();
  expect(raiz.querySelector('input.invalido')).not.toBeNull();
  expect(raiz.querySelector('app-error-campo')?.textContent?.trim()).toBe('Escribe el peso.');
  campo.setValue('5');
  vista.detectChanges();
  expect(raiz.querySelector('input.invalido, app-error-campo')).toBeNull();
});
