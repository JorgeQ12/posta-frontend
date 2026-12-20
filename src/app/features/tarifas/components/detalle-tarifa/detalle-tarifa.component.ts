import { TARIFAS, EJEMPLOS } from '../../constants/tarifas.constants';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { RUTAS } from '../../../../config/rutas.config';
import { CurrencyPipe, DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowRight } from '@lucide/angular';
import { Tarifa } from '../../../../shared/models/tarifa.model';
import { estimarCobro } from '../../../../shared/utils/cotizacion.utils';

@Component({
  selector: 'app-detalle-tarifa',
  imports: [RouterLink, DecimalPipe, CurrencyPipe, PercentPipe, LucideArrowRight],
  templateUrl: './detalle-tarifa.component.html',
  styleUrl: './detalle-tarifa.component.css',
})
export class DetalleTarifaComponent {
  readonly tarifa = input.required<Tarifa>();
  protected readonly textos = TARIFAS;
  protected readonly formato = FORMATO;
  protected readonly rutas = RUTAS;
  /** Actualiza el total de cada ejemplo y omite los paquetes fuera de los límites vigentes. */
  protected readonly casos = computed(() =>
    EJEMPLOS.flatMap((paquete) => {
      const cobro = estimarCobro(paquete, this.tarifa());
      return cobro ? [{ paquete, total: cobro.total }] : [];
    }),
  );
}
