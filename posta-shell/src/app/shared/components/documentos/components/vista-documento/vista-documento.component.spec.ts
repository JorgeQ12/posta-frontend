import { TestBed } from '@angular/core/testing';
import { TipoDocumentoVenta } from 'posta-mf-contrato';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { documentoVenta } from '../../../../../core/documentos/testing/documento.fixture';
import { prepararDialogo } from '../../../../testing/dialogo.fixture';
import { VistaDocumentoComponent } from './vista-documento.component';

function preparar(tipo: TipoDocumentoVenta) {
  const fixture = TestBed.createComponent(VistaDocumentoComponent);
  fixture.componentRef.setInput('vista', documentoVenta(tipo));
  const dialogo = prepararDialogo(fixture.nativeElement);
  fixture.detectChanges();
  return { fixture, dialogo };
}

describe('VistaDocumentoComponent', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('cambia de guía a factura sin perder la venta y restablece el desplazamiento', () => {
    const { fixture, dialogo } = preparar(TipoDocumentoVenta.Guia);
    expect(dialogo.open).toBe(true);
    expect(dialogo.querySelector('app-guia figcaption')?.textContent).toContain('00123456');
    expect(dialogo.textContent).toContain('Juan Ejemplo');
    const fondo = dialogo.querySelector<HTMLElement>('.fondo')!;
    fondo.scrollTop = 180;
    dialogo.querySelectorAll<HTMLButtonElement>('.modos button')[1]!.click();
    fixture.detectChanges();
    expect(fondo.scrollTop).toBe(0);
    expect(dialogo.querySelector('app-guia')).toBeNull();
    expect(dialogo.querySelector('app-factura h2')?.textContent).toContain('Factura de venta');
    expect(dialogo.querySelector('app-factura time')?.getAttribute('datetime')).toBe(
      documentoVenta().envio.fechaCreacion,
    );
    expect(dialogo.querySelector('app-factura')?.textContent).toContain('00123456');
  });

  it('imprime por solicitud y notifica el cierre del visor', () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {});
    const { fixture, dialogo } = preparar(TipoDocumentoVenta.Factura);
    const cerrar = vi.fn();
    fixture.componentInstance.cerrar.subscribe(cerrar);
    expect(dialogo.querySelector('app-factura')).not.toBeNull();
    expect(imprimir).not.toHaveBeenCalled();
    dialogo.querySelector<HTMLButtonElement>('button[title="Imprimir"]')!.click();
    expect(imprimir).toHaveBeenCalledOnce();
    dialogo.querySelector<HTMLButtonElement>('.cerrar')!.click();
    expect(cerrar).toHaveBeenCalledOnce();
  });
});
