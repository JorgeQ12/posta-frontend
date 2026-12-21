import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideFileText,
  LucidePackage,
} from '@lucide/angular';

import { TipoDocumentoVenta } from '../../../../shared/components/vista-documento/enums/tipo-documento-venta.enum';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { REPORTE_VENTAS } from '../../constants/ventas.constants';
import type { PaginaVentas } from '../../models/venta.model';

@Component({
  selector: 'app-listado-ventas',
  imports: [
    DatePipe,
    DecimalPipe,
    LucideChevronLeft,
    LucideChevronRight,
    LucideFileText,
    LucidePackage,
  ],
  templateUrl: './listado-ventas.component.html',
  styleUrl: './listado-ventas.component.css',
})
export class ListadoVentasComponent {
  protected readonly iconos = ICONOS;
  readonly resultado = input.required<PaginaVentas>();
  readonly ocupado = input(false);
  readonly cambiarPagina = output<number>();
  readonly abrir = output<{ numeroGuia: string; tipo: TipoDocumentoVenta }>();

  protected readonly documentos = TipoDocumentoVenta;
  protected readonly formato = FORMATO;
  protected readonly formatoFecha = REPORTE_VENTAS.fecha;

  /** Calcula la posición de la primera venta de la página en el reporte. */
  protected readonly desde = computed(() => {
    const { pagina, tamano } = this.resultado();
    return (pagina - 1) * tamano + 1;
  });

  /** Calcula la última posición con la cantidad real de ventas recibidas. */
  protected readonly hasta = computed(() => this.desde() + this.resultado().ventas.length - 1);
}
