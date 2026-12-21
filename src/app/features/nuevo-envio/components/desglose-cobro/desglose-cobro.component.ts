import { FORMATO_ENVIO } from '../../constants/nuevo-envio.constants';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { RUTAS } from '../../../../config/rutas.config';
import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowUpRight } from '@lucide/angular';
import type { Cobro } from '../../../../shared/models/detalle-envio.model';
import type { Tarifa } from '../../../tarifas/models/tarifa.model';

@Component({
  selector: 'app-desglose-cobro',
  imports: [DecimalPipe, RouterLink, LucideArrowUpRight],
  templateUrl: './desglose-cobro.component.html',
  styleUrl: './desglose-cobro.component.css',
})
export class DesgloseCobroComponent {
  readonly formato = FORMATO;
  readonly mascara = FORMATO_ENVIO;
  readonly rutas = RUTAS;
  readonly tarifa = input.required<Tarifa>();
  readonly cobro = input.required<Cobro | null>();
  readonly cambioPrecio = input(false);
  readonly peso = input.required<number>();
  readonly pesoAdicional = computed(() => Math.max(0, this.peso() - this.tarifa().kilosBase));
}
