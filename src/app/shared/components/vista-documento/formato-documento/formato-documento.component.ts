import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';

import { FORMATO } from '../../../constants/formato.constants';
import { FORMATO_IMPRESION } from '../constants/vista-documento.constants';
import { TipoDocumentoVenta } from '../enums/tipo-documento-venta.enum';
import type { Envio } from '../../../models/detalle-envio.model';

/** Presenta el encabezado y el total de la venta con el contenido y el código de cada documento. */
@Component({
  selector: 'app-formato-documento',
  imports: [DatePipe, DecimalPipe],
  templateUrl: './formato-documento.component.html',
  styleUrl: './formato-documento.component.css',
})
export class FormatoDocumentoComponent {
  readonly envio = input.required<Envio>();
  readonly tipo = input.required<TipoDocumentoVenta>();
  protected readonly documentos = TipoDocumentoVenta;
  protected readonly formato = FORMATO;
  protected readonly impresion = FORMATO_IMPRESION;
}
