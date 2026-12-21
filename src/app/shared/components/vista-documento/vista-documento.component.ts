import { Component, input, linkedSignal, output } from '@angular/core';
import { LucideFileText, LucidePackage, LucidePrinter, LucideX } from '@lucide/angular';
import { ICONOS } from '../../config/iconos.config';

import { TipoDocumentoVenta } from './enums/tipo-documento-venta.enum';
import type { Envio } from '../../models/detalle-envio.model';
import { FacturaComponent } from './factura/factura.component';
import { GuiaComponent } from './guia/guia.component';
import { ModalComponent } from '../modal/modal.component';

@Component({
  selector: 'app-vista-documento',
  imports: [
    LucideFileText,
    LucidePackage,
    LucidePrinter,
    LucideX,
    GuiaComponent,
    FacturaComponent,
    ModalComponent,
  ],
  templateUrl: './vista-documento.component.html',
  styleUrl: './vista-documento.component.css',
})
export class VistaDocumentoComponent {
  protected readonly iconos = ICONOS;
  protected readonly documentos = TipoDocumentoVenta;
  readonly envio = input.required<Envio>();
  readonly tipo = input.required<TipoDocumentoVenta>();
  readonly cerrar = output<void>();
  protected readonly seleccionado = linkedSignal(() => this.tipo());

  /** Cambia entre guía y factura del mismo envío y vuelve al inicio de la hoja. */
  protected seleccionar(tipo: TipoDocumentoVenta, fondo: HTMLElement) {
    this.seleccionado.set(tipo);
    fondo.scrollTop = 0;
  }

  /** Abre la impresión del navegador con el documento seleccionado. */
  protected imprimir() {
    window.print();
  }
}
