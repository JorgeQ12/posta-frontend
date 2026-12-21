import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { EstadoVacioComponent } from './estado-vacio.component';

@Component({
  imports: [EstadoVacioComponent],
  template: `
    <ventas-estado-vacio titulo="Sin ventas" ilustracion="/recursos/sin-ventas.svg">
      Consulta nuevamente el historial.
      <button accionVacio type="button" (click)="reintentar()">Reintentar</button>
    </ventas-estado-vacio>
  `,
})
class HistorialDePrueba {
  readonly reintentar = vi.fn();
}

describe('EstadoVacioComponent', () => {
  it('separa la explicación de la acción y conserva el manejador del contenedor', () => {
    const vista = TestBed.createComponent(HistorialDePrueba);
    vista.detectChanges();
    const raiz: HTMLElement = vista.nativeElement;

    expect(raiz.querySelector('img')?.getAttribute('src')).toBe('/recursos/sin-ventas.svg');
    expect(raiz.querySelector('h2')?.textContent).toBe('Sin ventas');
    expect(raiz.querySelector('p')?.textContent?.trim()).toBe('Consulta nuevamente el historial.');
    raiz.querySelector('button')!.click();
    expect(vista.componentInstance.reintentar).toHaveBeenCalledOnce();
  });
});
