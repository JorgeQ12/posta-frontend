import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { EstadoVacioComponent } from './estado-vacio.component';

@Component({
  imports: [EstadoVacioComponent],
  template: `
    <tarifas-estado-vacio titulo="Consulta fallida" ilustracion="/recursos/reparto.svg">
      Vuelve a consultar la tarifa.
      <button accionVacio (click)="reintentar()">Reintentar</button>
    </tarifas-estado-vacio>
  `,
})
class ConsultaFallida {
  readonly reintentar = vi.fn();
}

describe('EstadoVacioComponent', () => {
  it('separa la explicación de la acción y conserva el manejador de la página', () => {
    const fixture = TestBed.createComponent(ConsultaFallida);
    fixture.detectChanges();
    const raiz: HTMLElement = fixture.nativeElement;
    expect(raiz.querySelector('h2')?.textContent).toBe('Consulta fallida');
    expect(raiz.querySelector('img')?.getAttribute('src')).toBe('/recursos/reparto.svg');
    expect(raiz.querySelector('p')?.textContent?.trim()).toBe('Vuelve a consultar la tarifa.');
    raiz.querySelector<HTMLButtonElement>('tarifas-estado-vacio > button')!.click();
    expect(fixture.componentInstance.reintentar).toHaveBeenCalledOnce();
  });
});
