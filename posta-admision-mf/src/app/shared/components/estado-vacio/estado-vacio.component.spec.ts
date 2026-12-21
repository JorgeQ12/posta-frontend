import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { EstadoVacioComponent } from './estado-vacio.component';

@Component({
  imports: [EstadoVacioComponent],
  template: `
    <app-estado-vacio titulo="Sin ciudades">
      Consulta el catálogo de nuevo.
      <button accionVacio type="button">Reintentar</button>
    </app-estado-vacio>
  `,
})
class CatalogoVacio {}

it('EstadoVacioComponent separa la acción del mensaje y omite una ilustración ausente', () => {
  const vista = TestBed.createComponent(CatalogoVacio);
  vista.detectChanges();
  const raiz: HTMLElement = vista.nativeElement;
  expect(raiz.querySelector('h2')?.textContent).toBe('Sin ciudades');
  expect(raiz.querySelector('p')?.textContent?.trim()).toBe('Consulta el catálogo de nuevo.');
  expect(raiz.querySelector('app-estado-vacio > button')?.textContent).toBe('Reintentar');
  expect(raiz.querySelector('img')).toBeNull();
});
