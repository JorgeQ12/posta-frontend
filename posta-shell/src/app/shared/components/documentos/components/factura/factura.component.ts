import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideArrowRight } from '@lucide/angular';
import { type EnvioDocumento, TipoDocumentoVenta } from 'posta-mf-contrato';
import { ICONOS } from '../../../../config/iconos.config';
import { FORMATO } from '../../constants/formato.constants';
import { FormatoDocumentoComponent } from '../formato-documento/formato-documento.component';
import { NombreCompletoPipe } from '../../pipes/nombre-completo.pipe';
import { codigoQr } from './utils/codigo-qr.util';

/** Muestra la factura con los importes y tasas almacenados, incluso si la tarifa ha cambiado. */
@Component({
  selector: 'app-factura',
  imports: [DecimalPipe, LucideArrowRight, FormatoDocumentoComponent, NombreCompletoPipe],
  templateUrl: './factura.component.html',
  styleUrl: './factura.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FacturaComponent {
  readonly envio = input.required<EnvioDocumento>();

  protected readonly formato = FORMATO;
  protected readonly iconos = ICONOS;
  protected readonly tipo = TipoDocumentoVenta.Factura;
  protected readonly qr = computed(() => {
    const { numeroGuia, cobro } = this.envio();
    return codigoQr(numeroGuia, cobro.total);
  });
}
