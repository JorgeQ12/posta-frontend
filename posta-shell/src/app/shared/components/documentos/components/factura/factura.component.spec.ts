import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { documentoVenta } from '../../../../../core/documentos/testing/documento.fixture';
import { FacturaComponent } from './factura.component';

describe('FacturaComponent', () => {
  it('identifica al remitente como cliente y actualiza el QR al cambiar la venta', () => {
    const fixture = TestBed.createComponent(FacturaComponent);
    const { envio } = documentoVenta();
    fixture.componentRef.setInput('envio', envio);
    fixture.detectChanges();
    const raiz: HTMLElement = fixture.nativeElement;
    const codigo = () => raiz.querySelector('.qr path')?.getAttribute('d');
    const inicial = codigo();
    expect(inicial).toBeTruthy();
    expect(raiz.querySelector('.partes strong')?.textContent).toContain('Ana Ejemplo');
    expect(raiz.querySelector('.conceptos')?.textContent).toContain('19 %');
    expect(raiz.querySelector('.conceptos tr:last-child td:last-child')?.textContent).toContain(
      '190',
    );
    fixture.componentRef.setInput('envio', { ...envio, numeroGuia: '00123457' });
    fixture.detectChanges();
    expect(codigo()).not.toBe(inicial);
  });
});
