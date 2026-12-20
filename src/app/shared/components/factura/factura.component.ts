import { CurrencyPipe, DatePipe, DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { LucideArrowRight } from '@lucide/angular';

import { FORMATO } from '../../constants/formato.constants';
import { FORMATO_IMPRESION, TEXTOS_IMPRESION } from '../../constants/impresion.constants';
import type { Envio } from '../../models/detalle-envio.model';
import { MarcaComponent } from '../marca/marca.component';
import { codigoQr } from './codigo-qr.utils';

@Component({
  selector: 'app-factura',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, PercentPipe, LucideArrowRight, MarcaComponent],
  templateUrl: './factura.component.html',
  styleUrl: './factura.component.css',
})
export class FacturaComponent {
  protected readonly textos = TEXTOS_IMPRESION;
  protected readonly formato = FORMATO;
  protected readonly impresion = FORMATO_IMPRESION;
  readonly envio = input.required<Envio>();
  /** Actualiza el QR con el número y el total registrados al confirmar la venta. */
  protected readonly qr = computed(() =>
    codigoQr(this.envio().numeroGuia, this.envio().cobro.total),
  );
}
