import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  type ElementRef,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { LucideFileText, LucidePackage, LucidePrinter, LucideX } from '@lucide/angular';
import { type DocumentoVenta, TipoDocumentoVenta } from 'posta-mf-contrato';
import { ICONOS } from '../../../../config/iconos.config';
import { FacturaComponent } from '../factura/factura.component';
import { GuiaComponent } from '../guia/guia.component';

/** Muestra la guía y la factura a partir de la venta registrada o de su detalle histórico. */
@Component({
  selector: 'app-vista-documento',
  imports: [LucideFileText, LucidePackage, LucidePrinter, LucideX, FacturaComponent, GuiaComponent],
  templateUrl: './vista-documento.component.html',
  styleUrl: './vista-documento.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VistaDocumentoComponent {
  readonly vista = input.required<DocumentoVenta>();
  readonly cerrar = output<void>();

  private readonly modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  protected readonly iconos = ICONOS;
  protected readonly documentos = TipoDocumentoVenta;
  protected readonly seleccionado = linkedSignal(() => this.vista().tipo);

  constructor() {
    afterRenderEffect((limpiar) => {
      const dialogo = this.modal().nativeElement;
      if (!dialogo.open) dialogo.showModal();
      limpiar(() => dialogo.close());
    });
  }

  protected seleccionar(tipo: TipoDocumentoVenta, fondo: HTMLElement): void {
    this.seleccionado.set(tipo);
    fondo.scrollTop = 0;
  }

  /** Los estilos de impresión del documento anfitrión ocultan el resto de la aplicación. */
  protected imprimir(): void {
    window.print();
  }
}
