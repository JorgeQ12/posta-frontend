import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { LucideArrowUpRight } from '@lucide/angular';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import type { Cobro, Tarifa } from '../../models/admision-api.model';

/** Presenta el cobro en COP y comunica a la página el clic sobre la consulta de tarifas. */
@Component({
  selector: 'app-desglose-cobro',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, LucideArrowUpRight],
  templateUrl: './desglose-cobro.component.html',
  styleUrl: './desglose-cobro.component.css',
})
export class DesgloseCobroComponent {
  readonly tarifa = input.required<Tarifa>();
  readonly cobro = input.required<Cobro | null>();
  readonly peso = input.required<number>();
  readonly cambioPrecio = input(false);
  readonly enlaceTarifas = input.required<string | null>();
  readonly verTarifas = output<MouseEvent>();
  protected readonly formato = FORMATO;
  protected readonly pesoAdicional = computed(() =>
    Math.max(0, this.peso() - this.tarifa().kilosBase),
  );
}
