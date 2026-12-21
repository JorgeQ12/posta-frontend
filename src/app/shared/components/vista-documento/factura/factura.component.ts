import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { LucideArrowRight } from '@lucide/angular';
import { NombreCompletoPipe } from '../../../pipes/nombre-completo.pipe';
import { ICONOS } from '../../../config/iconos.config';

import { FORMATO } from '../../../constants/formato.constants';
import { TipoDocumentoVenta } from '../enums/tipo-documento-venta.enum';
import type { Envio } from '../../../models/detalle-envio.model';
import { FormatoDocumentoComponent } from '../formato-documento/formato-documento.component';
import { codigoQr } from './utils/codigo-qr.utils';

@Component({
  selector: 'app-factura',
  imports: [DecimalPipe, NombreCompletoPipe, LucideArrowRight, FormatoDocumentoComponent],
  templateUrl: './factura.component.html',
  styleUrl: './factura.component.css',
})
export class FacturaComponent {
  protected readonly iconos = ICONOS;
  protected readonly tipo = TipoDocumentoVenta.Factura;
  protected readonly formato = FORMATO;
  readonly envio = input.required<Envio>();

  /** Actualiza el QR con el número y el total registrados al confirmar la venta. */
  protected readonly qr = computed(() =>
    codigoQr(this.envio().numeroGuia, this.envio().cobro.total),
  );
}
