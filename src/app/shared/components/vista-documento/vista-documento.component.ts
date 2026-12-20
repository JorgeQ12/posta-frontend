import { AfterViewInit, Component, ElementRef, input, output, viewChild } from '@angular/core';
import { LucidePrinter, LucideX } from '@lucide/angular';

import { DOCUMENTOS, type TipoDocumentoVenta } from '../../constants/documentos.constants';
import { TEXTOS_IMPRESION } from '../../constants/impresion.constants';
import type { Envio } from '../../models/detalle-envio.model';
import { FacturaComponent } from '../factura/factura.component';
import { GuiaComponent } from '../guia/guia.component';

@Component({
  selector: 'app-vista-documento',
  imports: [LucidePrinter, LucideX, GuiaComponent, FacturaComponent],
  templateUrl: './vista-documento.component.html',
  styleUrl: './vista-documento.component.css',
})
export class VistaDocumentoComponent implements AfterViewInit {
  protected readonly textos = TEXTOS_IMPRESION;
  protected readonly documentos = DOCUMENTOS;
  readonly envio = input.required<Envio>();
  readonly tipo = input.required<TipoDocumentoVenta>();
  readonly cerrar = output<void>();
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  /** Abre el diálogo cuando su contenido ya está disponible en la vista. */
  ngAfterViewInit() {
    this.dialogo().nativeElement.showModal();
  }

  /** Abre la impresión del navegador con el documento seleccionado. */
  protected imprimir() {
    window.print();
  }
}
