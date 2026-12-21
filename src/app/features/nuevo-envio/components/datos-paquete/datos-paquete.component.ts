import { UNIDAD, FORMATO_ENVIO, type Unidad } from '../../constants/nuevo-envio.constants';
import { NumeroDirective } from '../../../../shared/directives/numero/numero.directive';
import { TipoNumero } from '../../../../shared/directives/numero/enums/tipo-numero.enum';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { Component, computed, input, output } from '@angular/core';
import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { LucideEraser, LucidePackage } from '@lucide/angular';
import {
  ContenedorCampoDirective,
  ValidacionCampoDirective,
} from '../../../../shared/directives/validacion-campo/validacion-campo.directive';
import { ICONOS } from '../../../../shared/config/iconos.config';
import type { Paquete } from '../../../../shared/models/detalle-envio.model';
import type { Tarifa } from '../../../tarifas/models/tarifa.model';
import type { FormularioPaquete } from '../../services/borrador-envio.service';
import { medirVolumen } from '../../utils/cotizacion.utils';

@Component({
  selector: 'app-datos-paquete',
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
  templateUrl: './datos-paquete.component.html',
  styleUrl: './datos-paquete.component.css',
})
export class DatosPaqueteComponent {
  protected readonly iconos = ICONOS;
  readonly formato = FORMATO;
  readonly numero = TipoNumero;
  readonly unidadMedida = UNIDAD;
  readonly mascara = FORMATO_ENVIO;
  readonly grupo = input.required<FormularioPaquete>();
  readonly paquete = input.required<Paquete>();
  readonly tarifa = input.required<Tarifa>();
  readonly limpiar = output<void>();
  readonly cambiarUnidad = output<Unidad>();
  readonly volumen = computed(() => medirVolumen(this.paquete()));
  readonly excedeVolumen = computed(() => this.volumen() > this.tarifa().volumenMaximo);
  readonly excedeValor = computed(() => this.paquete().valorDeclarado > this.tarifa().valorMaximo);
  readonly medidas = [
    'largo',
    'ancho',
    'alto',
  ] as const satisfies readonly (keyof FormularioPaquete['controls'])[];
  readonly unidades = [UNIDAD.centimetros, UNIDAD.metros] as const;
}
