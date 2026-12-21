import { registerLocaleData } from '@angular/common';
import esCO from '@angular/common/locales/es-CO';
import { LOCALE_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TipoDocumentoVenta } from 'posta-mf-contrato';
import { describe, expect, it } from 'vitest';
import { documentoVenta } from '../../../../../core/documentos/testing/documento.fixture';
import { FormatoDocumentoComponent } from './formato-documento.component';

describe('FormatoDocumentoComponent', () => {
  it('usa el día de Colombia y conserva el total de la venta al cambiar de formato', () => {
    registerLocaleData(esCO);
    TestBed.configureTestingModule({ providers: [{ provide: LOCALE_ID, useValue: 'es-CO' }] });
    const fixture = TestBed.createComponent(FormatoDocumentoComponent);
    fixture.componentRef.setInput('envio', documentoVenta().envio);
    const raiz: HTMLElement = fixture.nativeElement;
    for (const tipo of [TipoDocumentoVenta.Guia, TipoDocumentoVenta.Factura]) {
      fixture.componentRef.setInput('tipo', tipo);
      fixture.detectChanges();
      expect(raiz.querySelector('time')?.textContent).toContain('1 de enero de 2026');
      expect(raiz.querySelector('dd')?.textContent).toContain('$1.190,00');
      expect(raiz.querySelector('article')?.classList.contains('guia')).toBe(
        tipo === TipoDocumentoVenta.Guia,
      );
    }
  });
});
