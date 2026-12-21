import { FORMATO } from '../../../../shared/constants/formato.constants';
import { TipoDocumentoVenta } from '../../../../shared/components/vista-documento/enums/tipo-documento-venta.enum';
import { DecimalPipe } from '@angular/common';
import { Component, input, output, signal } from '@angular/core';
import {
  LucideCheck,
  LucideArrowRight,
  LucidePlus,
  LucidePackage,
  LucideFileText,
} from '@lucide/angular';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { ModalComponent } from '../../../../shared/components/modal/modal.component';
import { VistaDocumentoComponent } from '../../../../shared/components/vista-documento/vista-documento.component';
import type { Envio } from '../../../../shared/models/detalle-envio.model';

@Component({
  selector: 'app-venta-confirmada',
  imports: [
    DecimalPipe,
    LucideCheck,
    LucideArrowRight,
    LucidePlus,
    LucidePackage,
    LucideFileText,
    ModalComponent,
    VistaDocumentoComponent,
  ],
  templateUrl: './venta-confirmada.component.html',
  styleUrl: './venta-confirmada.component.css',
})
export class VentaConfirmadaComponent {
  protected readonly iconos = ICONOS;
  readonly formato = FORMATO;
  readonly documentos = TipoDocumentoVenta;
  readonly envio = input.required<Envio>();
  readonly cerrar = output<void>();
  /** La vista de impresión se abre sobre la venta y al cerrarse devuelve el foco a la confirmación. */
  readonly documento = signal<TipoDocumentoVenta | null>(null);
}
