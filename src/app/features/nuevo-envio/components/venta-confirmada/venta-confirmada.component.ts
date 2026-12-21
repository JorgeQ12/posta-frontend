import { FORMATO } from '../../../../shared/constants/formato.constants';
import { RUTAS } from '../../../../config/rutas.config';
import {
  DOCUMENTOS,
  type TipoDocumentoVenta,
} from '../../../../shared/constants/documentos.constants';
import { DecimalPipe } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideCheck,
  LucideChevronsRight,
  LucideMapPin,
  LucidePlus,
  LucidePrinter,
  LucideReceiptText,
  LucideX,
} from '@lucide/angular';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { VistaDocumentoComponent } from '../../../../shared/components/vista-documento/vista-documento.component';
import type { Envio } from '../../../../shared/models/detalle-envio.model';

@Component({
  selector: 'app-venta-confirmada',
  imports: [
    DecimalPipe,
    RouterLink,
    LucideCheck,
    LucideChevronsRight,
    LucideMapPin,
    LucidePlus,
    LucidePrinter,
    LucideReceiptText,
    LucideX,
    ModalComponent,
    VistaDocumentoComponent,
  ],
  templateUrl: './venta-confirmada.component.html',
  styleUrl: './venta-confirmada.component.css',
})
export class VentaConfirmadaComponent {
  readonly formato = FORMATO;
  readonly rutas = RUTAS;
  readonly documentos = DOCUMENTOS;
  readonly envio = input.required<Envio>();
  readonly cerrar = output<void>();
  /** La vista de impresión se abre sobre la venta y al cerrarse devuelve el foco a la confirmación. */
  readonly documento = signal<TipoDocumentoVenta | null>(null);
}
