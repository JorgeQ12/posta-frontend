import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { documentoVenta } from '../../../../../core/documentos/testing/documento.fixture';
import { GuiaComponent } from './guia.component';

describe('GuiaComponent', () => {
  it('conserva el orden de las partes y convierte las dimensiones a centímetros', () => {
    const fixture = TestBed.createComponent(GuiaComponent);
    fixture.componentRef.setInput('envio', documentoVenta().envio);
    fixture.detectChanges();
    const raiz: HTMLElement = fixture.nativeElement;
    const textos = (selector: string) =>
      [...raiz.querySelectorAll(selector)].map((nodo) => nodo.textContent?.trim());
    expect(textos('.trayecto strong')).toEqual(['Bogotá', 'Cali']);
    expect(textos('.partes strong')).toEqual(['Ana Ejemplo', 'Juan Ejemplo']);
    expect(raiz.querySelector('.paquete')?.textContent).toMatch(/40\s*×\s*30\s*×\s*20\s*cm/);
    expect(raiz.querySelector('.barras path')?.getAttribute('d')).toBeTruthy();
  });
});
