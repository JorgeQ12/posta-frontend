import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { LucideChevronLeft, LucideChevronRight } from '@lucide/angular';

import {
  DOCUMENTOS,
  type TipoDocumentoVenta,
} from '../../../../shared/constants/documentos.constants';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { REPORTE_VENTAS, TEXTOS_VENTAS } from '../../constants/ventas.constants';
import type { PaginaVentas } from '../../models/venta.model';

@Component({
  selector: 'app-listado-ventas',
  imports: [CurrencyPipe, DatePipe, DecimalPipe, LucideChevronLeft, LucideChevronRight],
  templateUrl: './listado-ventas.component.html',
  styleUrl: './listado-ventas.component.css',
})
export class ListadoVentasComponent {
  readonly resultado = input.required<PaginaVentas>();
  readonly ocupado = input(false);
  readonly cambiarPagina = output<number>();
  readonly abrir = output<{ numeroGuia: number; tipo: TipoDocumentoVenta }>();

  protected readonly textos = TEXTOS_VENTAS;
  protected readonly documentos = DOCUMENTOS;
  protected readonly formato = FORMATO;
  protected readonly reporte = REPORTE_VENTAS;

  /** Calcula la posición de la primera venta de la página en el reporte. */
  protected readonly desde = computed(() => {
    const { pagina, tamano } = this.resultado();
    return (pagina - 1) * tamano + 1;
  });

  /** Calcula la última posición con la cantidad real de ventas recibidas. */
  protected readonly hasta = computed(() => this.desde() + this.resultado().ventas.length - 1);
}
