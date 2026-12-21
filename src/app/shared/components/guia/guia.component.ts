import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { LucideArrowRight } from '@lucide/angular';

import { FORMATO } from '../../constants/formato.constants';
import { FORMATO_IMPRESION } from '../../constants/impresion.constants';
import type { Envio } from '../../models/detalle-envio.model';
import { codigoDeBarras } from './codigo-barras.utils';

@Component({
  selector: 'app-guia',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, LucideArrowRight],
  templateUrl: './guia.component.html',
  styleUrl: './guia.component.css',
})
export class GuiaComponent {
  protected readonly formato = FORMATO;
  protected readonly impresion = FORMATO_IMPRESION;
  readonly envio = input.required<Envio>();
  /** Actualiza el código de barras cuando cambia la guía visible. */
  protected readonly barras = computed(() => codigoDeBarras(this.envio().numeroGuia));
}
