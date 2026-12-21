import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import {
  LucideArrowRight,
  LucideCheck,
  LucideFileText,
  LucidePackage,
  LucidePlus,
  LucideX,
} from '@lucide/angular';
import { TipoDocumentoVenta } from 'posta-mf-contrato';
import { SERVICIOS_SHELL } from '../../../../core/integracion-shell/tokens/servicios-shell.token';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import type { Envio } from '../../models/admision-api.model';
import { DialogoContenidoDirective } from './directives/dialogo-contenido.directive';

/** Mantiene el comprobante abierto mientras el Shell presenta la guía o la factura. */
@Component({
  selector: 'app-venta-confirmada',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './venta-confirmada.component.html',
  styleUrl: './venta-confirmada.component.css',
  imports: [
    DecimalPipe,
    LucideArrowRight,
    LucideCheck,
    LucideFileText,
    LucidePackage,
    LucidePlus,
    LucideX,
    DialogoContenidoDirective,
  ],
})
export class VentaConfirmadaComponent {
  private readonly portal = inject(SERVICIOS_SHELL, { optional: true });
  readonly envio = input.required<Envio>();
  readonly cerrar = output<void>();
  protected readonly iconos = ICONOS;
  protected readonly formato = FORMATO;
  protected readonly documentos = TipoDocumentoVenta;
  protected readonly visor =
    typeof this.portal?.documentos?.abrir === 'function' ? this.portal.documentos : undefined;
  protected readonly avisoImpresion = this.visor ? null : 'Abre Posta para imprimir los documentos.';

  protected abrirDocumento(tipo: TipoDocumentoVenta): void {
    if (!this.visor || this.portal?.fin?.aborted) return;
    void this.visor.abrir({ tipo, envio: this.envio() });
  }
}
