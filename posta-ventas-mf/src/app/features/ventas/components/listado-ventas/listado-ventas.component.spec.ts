import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { TipoDocumentoVenta } from 'posta-mf-contrato';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appConfig } from '../../../../app.config';
import { reporte, venta } from '../../testing/ventas.fixture';
import { ListadoVentasComponent } from './listado-ventas.component';

describe('ListadoVentasComponent', () => {
  let vista: ComponentFixture<ListadoVentasComponent>;
  let raiz: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
    vista = TestBed.createComponent(ListadoVentasComponent);
    vista.componentRef.setInput('resultado', reporte);
    vista.componentRef.setInput('estaConsultando', false);
    vista.componentRef.setInput('puedeImprimir', true);
    vista.detectChanges();
    raiz = vista.nativeElement;
  });

  it('muestra todos los dígitos de la guía y el día de la venta en Colombia', () => {
    expect(raiz.querySelector('tbody th strong')?.textContent).toBe(venta.numeroGuia);
    const fecha = raiz.querySelector('time')!;
    expect(fecha.dateTime).toBe(venta.fechaCreacion);
    expect(fecha.textContent?.trim()).toMatch(/^1 de .+ de 2026$/);
    expect(raiz.querySelector('.paginacion')).toBeNull();
  });

  it('emite la guía y el tipo de documento elegidos sin abrir un visor local', () => {
    const abrir = vi.fn();
    vista.componentInstance.abrir.subscribe(abrir);
    const [guia, factura] = raiz.querySelectorAll<HTMLButtonElement>('.documentos button');
    guia.click();
    factura.click();
    expect(abrir.mock.calls).toEqual([
      [{ numeroGuia: venta.numeroGuia, tipo: TipoDocumentoVenta.Guia }],
      [{ numeroGuia: venta.numeroGuia, tipo: TipoDocumentoVenta.Factura }],
    ]);
  });

  it('explica por qué no se puede imprimir sin el servicio de documentos', () => {
    vista.componentRef.setInput('puedeImprimir', false);
    vista.detectChanges();
    const botones = raiz.querySelectorAll<HTMLButtonElement>('.documentos button');
    expect(botones).toHaveLength(2);
    for (const boton of botones) {
      expect(boton.disabled).toBe(true);
      expect(boton.title).toContain('Abre Ventas desde Posta');
    }
  });

  it('limita los cambios de página y bloquea las acciones durante una consulta', () => {
    const cambiar = vi.fn();
    vista.componentInstance.cambiarPagina.subscribe(cambiar);
    const dosPaginas = { ...reporte, tamano: 1, totalRegistros: 2 };
    vista.componentRef.setInput('resultado', dosPaginas);
    vista.detectChanges();
    const [anterior, siguiente] = raiz.querySelectorAll<HTMLButtonElement>('.controles button');
    expect(anterior.disabled).toBe(true);
    siguiente.click();
    expect(cambiar).toHaveBeenCalledWith(2);

    vista.componentRef.setInput('resultado', { ...dosPaginas, pagina: 2 });
    vista.detectChanges();
    expect(raiz.querySelector('.paginacion')?.textContent).toContain('2–2 de 2 ventas');
    expect(siguiente.disabled).toBe(true);
    anterior.click();
    expect(cambiar).toHaveBeenLastCalledWith(1);

    vista.componentRef.setInput('estaConsultando', true);
    vista.detectChanges();
    expect(anterior.disabled).toBe(true);
    expect(raiz.querySelector('button:enabled')).toBeNull();
  });
});
