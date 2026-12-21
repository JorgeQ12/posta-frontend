import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { type EnvioDocumento, TipoDocumentoVenta } from 'posta-mf-contrato';
import { FORMATO } from '../../constants/formato.constants';

/** Enmarca cada hoja con la fecha de registro y el total cobrado en esa venta. */
@Component({
  selector: 'app-formato-documento',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './formato-documento.component.html',
  styleUrl: './formato-documento.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormatoDocumentoComponent {
  readonly envio = input.required<EnvioDocumento>();
  readonly tipo = input.required<TipoDocumentoVenta>();

  protected readonly documentos = TipoDocumentoVenta;
  protected readonly formato = FORMATO;
}
