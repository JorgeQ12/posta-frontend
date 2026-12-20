import { TEXTOS_ENVIO } from '../../constants/nuevo-envio.constants';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { RUTAS } from '../../../../config/rutas.config';
import {
  DOCUMENTOS,
  type TipoDocumentoVenta,
} from '../../../../shared/constants/documentos.constants';
import { DecimalPipe } from '@angular/common';
import {
  afterNextRender,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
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
    VistaDocumentoComponent,
  ],
  templateUrl: './venta-confirmada.component.html',
  styleUrl: './venta-confirmada.component.css',
})
export class VentaConfirmadaComponent {
  readonly t = TEXTOS_ENVIO;
  readonly formato = FORMATO;

  readonly rutas = RUTAS;
  readonly documentos = DOCUMENTOS;
  readonly envio = input.required<Envio>();
  readonly cerrar = output<void>();
  readonly documento = signal<TipoDocumentoVenta | null>(null);
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  /** Abre el diálogo de confirmación cuando su contenido ya está en pantalla. */
  constructor() {
    afterNextRender(() => this.dialogo().nativeElement.showModal());
  }
}
