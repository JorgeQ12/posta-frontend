import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  LucideChevronLeft,
  LucideChevronRight,
  LucideFileText,
  LucidePackage,
} from '@lucide/angular';
import { TipoDocumentoVenta } from 'posta-mf-contrato';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import type { PaginaVentas } from '../../models/ventas-api.model';
import type { SolicitudDocumento } from '../../models/ventas.model';

/** Presenta la página recibida y deja al contenedor solicitar los documentos y las demás páginas. */
@Component({
  selector: 'ventas-listado',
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListadoVentasComponent {
  readonly resultado = input.required<PaginaVentas>();
  readonly estaConsultando = input.required<boolean>();
  readonly puedeImprimir = input.required<boolean>();
  readonly abrir = output<SolicitudDocumento>();
  readonly cambiarPagina = output<number>();

  protected readonly documentos = TipoDocumentoVenta;
  protected readonly formato = FORMATO;
  protected readonly iconos = ICONOS;
  protected readonly desde = computed(() => {
    const { pagina, tamano } = this.resultado();
    return 1 + (pagina - 1) * tamano;
  });
  protected readonly hasta = computed(() => this.desde() + this.resultado().ventas.length - 1);
}
