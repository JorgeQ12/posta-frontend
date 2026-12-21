import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { ErrorCampoComponent } from './error-campo.component';

describe('ErrorCampoComponent', () => {
  it('reemplaza el error anterior y presenta el mensaje como texto', () => {
    const fixture = TestBed.createComponent(ErrorCampoComponent);
    const raiz: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('texto', 'Valor requerido');
    fixture.detectChanges();
    expect(raiz.textContent?.trim()).toBe('Valor requerido');
    fixture.componentRef.setInput('texto', 'Revisa el <valor>');
    fixture.detectChanges();
    expect(raiz.textContent?.trim()).toBe('Revisa el <valor>');
    expect(raiz.childElementCount).toBe(0);
  });
});
