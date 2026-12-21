import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { LucideEraser, LucidePackage } from '@lucide/angular';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { TipoNumero } from '../../../../shared/directives/numero/enums/tipo-numero.enum';
import { NumeroDirective } from '../../../../shared/directives/numero/numero.directive';
import {
  ContenedorCampoDirective,
  ValidacionCampoDirective,
} from '../../../../shared/directives/validacion-campo/validacion-campo.directive';
import { UNIDAD } from '../../constants/nuevo-envio.constants';
import type { Paquete, Tarifa } from '../../models/admision-api.model';
import type { FormularioPaquete, Unidad } from '../../models/nuevo-envio.model';
import { evaluarLimites } from '../../utils/cotizacion.utils';

/** Captura peso, valor y dimensiones y muestra los topes de la tarifa al editar. */
@Component({
  selector: 'app-datos-paquete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './datos-paquete.component.html',
  styleUrl: './datos-paquete.component.css',
  imports: [
    ReactiveFormsModule,
    DecimalPipe,
    TitleCasePipe,
    LucideEraser,
    LucidePackage,
    NumeroDirective,
    ContenedorCampoDirective,
    ValidacionCampoDirective,
  ],
})
export class DatosPaqueteComponent {
  readonly grupo = input.required<FormularioPaquete>();
  readonly paquete = input.required<Paquete>();
  readonly tarifa = input.required<Tarifa>();
  readonly puedeLimpiar = input.required<boolean>();
  readonly limpiar = output<void>();
  readonly cambiarUnidad = output<Unidad>();
  protected readonly iconos = ICONOS;
  protected readonly formato = FORMATO;
  protected readonly numero = TipoNumero;
  protected readonly unidades = Object.values(UNIDAD);
  protected readonly medidas = ['largo', 'ancho', 'alto'] as const;
  protected readonly limites = computed(() => evaluarLimites(this.paquete(), this.tarifa()));
}
