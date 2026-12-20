import { TEXTOS_ENVIO, FORMATO_ENVIO } from '../../constants/nuevo-envio.constants';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { RUTAS } from '../../../../config/rutas.config';
import { DecimalPipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideChevronDown, LucideChevronRight } from '@lucide/angular';
import type { Cobro } from '../../../../shared/models/detalle-envio.model';
import type { Tarifa } from '../../../../shared/models/tarifa.model';

@Component({
  selector: 'app-desglose-cobro',
  imports: [DecimalPipe, RouterLink, LucideChevronDown, LucideChevronRight],
  host: { '[class.oculto]': '!abierto()' },
  templateUrl: './desglose-cobro.component.html',
  styleUrl: './desglose-cobro.component.css',
})
export class DesgloseCobroComponent {
  readonly t = TEXTOS_ENVIO;
  readonly formato = FORMATO;
  readonly mascara = FORMATO_ENVIO;
  readonly rutas = RUTAS;
  readonly tarifa = input.required<Tarifa>();
  readonly cobro = input.required<Cobro | null>();
  readonly confirmado = input(false);
  readonly cambioPrecio = input(false);
  readonly excedido = input(false);
  readonly peso = input.required<number>();
  readonly abierto = signal(false);
  readonly pesoAdicional = computed(() => Math.max(0, this.peso() - this.tarifa().kilosBase));
}
