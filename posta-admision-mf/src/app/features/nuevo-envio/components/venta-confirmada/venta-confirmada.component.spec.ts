import { TestBed } from '@angular/core/testing';
import { TipoDocumentoVenta } from 'posta-mf-contrato';
import { describe, expect, it, vi } from 'vitest';
import { SERVICIOS_SHELL } from '../../../../core/integracion-shell/tokens/servicios-shell.token';
import { envio } from '../../testing/admision.fixture';
import { DialogoContenidoDirective } from './directives/dialogo-contenido.directive';
import { VentaConfirmadaComponent } from './venta-confirmada.component';

describe('VentaConfirmadaComponent', () => {
  function preparar(abrir?: () => void) {
    const cierre = new AbortController();
    TestBed.configureTestingModule({
      providers: [
        { provide: SERVICIOS_SHELL, useValue: { documentos: { abrir }, fin: cierre.signal } },
      ],
    }).overrideComponent(VentaConfirmadaComponent, {
      remove: { imports: [DialogoContenidoDirective] },
    });
    const vista = TestBed.createComponent(VentaConfirmadaComponent);
    vista.componentRef.setInput('envio', envio);
    vista.detectChanges();
    const raiz: HTMLElement = vista.nativeElement;
    const botones = raiz.querySelectorAll<HTMLButtonElement>('.documentos .secundario');
    return { guia: botones[0], factura: botones[1], cierre };
  }

  it('entrega el envío al visor del Shell y deja de enviar solicitudes tras la revocación', () => {
    const abrir = vi.fn();
    const { guia, factura, cierre } = preparar(abrir);
    guia.click();
    factura.click();
    cierre.abort();
    guia.click();
    expect(abrir.mock.calls).toEqual([
      [{ tipo: TipoDocumentoVenta.Guia, envio }],
      [{ tipo: TipoDocumentoVenta.Factura, envio }],
    ]);
  });

  it('bloquea las acciones de documentos sin visor', () => {
    const { guia, factura } = preparar();
    expect(guia.disabled).toBe(true);
    expect(factura.disabled).toBe(true);
  });
});
