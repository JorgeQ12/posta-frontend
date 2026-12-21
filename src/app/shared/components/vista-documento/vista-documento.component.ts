import { Component, input, output } from '@angular/core';
import { LucidePrinter, LucideX } from '@lucide/angular';

import { DOCUMENTOS, type TipoDocumentoVenta } from '../../constants/documentos.constants';
import type { Envio } from '../../models/detalle-envio.model';
import { FacturaComponent } from '../factura/factura.component';
import { GuiaComponent } from '../guia/guia.component';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-vista-documento',
  imports: [LucidePrinter, LucideX, GuiaComponent, FacturaComponent, ModalComponent],
  templateUrl: './vista-documento.component.html',
  styleUrl: './vista-documento.component.css',
})
export class VistaDocumentoComponent {
  protected readonly documentos = DOCUMENTOS;
  readonly envio = input.required<Envio>();
  readonly tipo = input.required<TipoDocumentoVenta>();
  readonly cerrar = output<void>();

  /** Abre la impresión del navegador con el documento seleccionado. */
  protected imprimir() {
    window.print();
  }
}
