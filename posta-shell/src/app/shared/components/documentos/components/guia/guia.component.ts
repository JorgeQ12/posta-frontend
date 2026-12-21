import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideArrowRight } from '@lucide/angular';
import { type EnvioDocumento, TipoDocumentoVenta } from 'posta-mf-contrato';
import { ICONOS } from '../../../../config/iconos.config';
import { FORMATO } from '../../constants/formato.constants';
import { FormatoDocumentoComponent } from '../formato-documento/formato-documento.component';
import { NombreCompletoPipe } from '../../pipes/nombre-completo.pipe';
import { codigoDeBarras } from './utils/codigo-barras.util';

/** Presenta las partes, el trayecto y el paquete registrados con el código de transporte. */
@Component({
  selector: 'app-guia',
  imports: [DecimalPipe, LucideArrowRight, FormatoDocumentoComponent, NombreCompletoPipe],
  templateUrl: './guia.component.html',
  styleUrl: './guia.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GuiaComponent {
  readonly envio = input.required<EnvioDocumento>();

  protected readonly formato = FORMATO;
  protected readonly iconos = ICONOS;
  protected readonly tipo = TipoDocumentoVenta.Guia;
  protected readonly barras = computed(() => codigoDeBarras(this.envio().numeroGuia));
}
