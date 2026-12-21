import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { EstadoVacioComponent } from './estado-vacio.component';

@Component({
  imports: [EstadoVacioComponent],
  template: `
    <posta-estado-vacio titulo="No se pudo abrir" ilustracion="/recursos/reparto.svg">
      Revisa tu conexión
      <button accionVacio type="button" (click)="intentos = intentos + 1">Reintentar</button>
    </posta-estado-vacio>
  `,
})
class EstadoConAccion {
  intentos = 0;
}

describe('EstadoVacioComponent', () => {
  it('separa la acción del mensaje y conserva el evento del contenedor', () => {
    const fixture = TestBed.createComponent(EstadoConAccion);
    fixture.detectChanges();
    const raiz: HTMLElement = fixture.nativeElement;
    expect(raiz.querySelector('p')?.textContent?.trim()).toBe('Revisa tu conexión');
    raiz.querySelector('button')!.click();
    expect(fixture.componentInstance.intentos).toBe(1);
  });
});
