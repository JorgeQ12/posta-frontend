import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { LucideArrowRight } from '@lucide/angular';
import { NombreCompletoPipe } from '../../../pipes/nombre-completo.pipe';
import { ICONOS } from '../../../config/iconos.config';

import { FORMATO } from '../../../constants/formato.constants';
import { TipoDocumentoVenta } from '../enums/tipo-documento-venta.enum';
import type { Envio } from '../../../models/detalle-envio.model';
import { FormatoDocumentoComponent } from '../formato-documento/formato-documento.component';
import { codigoDeBarras } from './utils/codigo-barras.utils';

@Component({
  selector: 'app-guia',
  imports: [DecimalPipe, NombreCompletoPipe, LucideArrowRight, FormatoDocumentoComponent],
  templateUrl: './guia.component.html',
  styleUrl: './guia.component.css',
})
export class GuiaComponent {
  protected readonly iconos = ICONOS;
  protected readonly tipo = TipoDocumentoVenta.Guia;
  protected readonly formato = FORMATO;
  readonly envio = input.required<Envio>();

  /** Actualiza el código de barras cuando cambia la guía visible. */
  protected readonly barras = computed(() => codigoDeBarras(this.envio().numeroGuia));
}
