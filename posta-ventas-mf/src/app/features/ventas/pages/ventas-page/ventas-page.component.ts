import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, DOCUMENT, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucidePlus, LucideSearch } from '@lucide/angular';
import { DestinoPortal } from 'posta-mf-contrato';
import { SERVICIOS_SHELL } from '../../../../core/integracion-shell/tokens/servicios-shell.token';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { EstadoVacioComponent } from '../../components/estado-vacio/estado-vacio.component';
import { ListadoVentasComponent } from '../../components/listado-ventas/listado-ventas.component';
import { CONSULTA_VENTAS } from '../../constants/consulta-ventas.constants';
import { ErrorVentas } from '../../enums/ventas.enum';
import type { SolicitudDocumento } from '../../models/ventas.model';
import { VentasService } from '../../services/ventas.service';
import { validarGuia } from '../../validators/guia.validator';
import { MENSAJES_GUIA } from './constants/ventas-page.constants';

/** Coordina el historial, la búsqueda de guías y la reimpresión de documentos durante una visita. */
@Component({
  selector: 'ventas-page',
  providers: [VentasService],
  imports: [
    NgTemplateOutlet,
    ReactiveFormsModule,
    LucidePlus,
    LucideSearch,
    EstadoVacioComponent,
    ListadoVentasComponent,
  ],
  templateUrl: './ventas-page.component.html',
  styleUrl: './ventas-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VentasPageComponent {
  private readonly navegador = inject(DOCUMENT);
  private readonly ciclo = inject(DestroyRef);
  private readonly portal = inject(SERVICIOS_SHELL, { optional: true });

  protected readonly ventas = inject(VentasService);
  protected readonly iconos = ICONOS;
  protected readonly errores = ErrorVentas;
  protected readonly minimoPrefijo = CONSULTA_VENTAS.minimoPrefijo;
  protected readonly navegacion = this.portal?.navegacion;
  protected readonly documentos =
    typeof this.portal?.documentos?.abrir === 'function' ? this.portal.documentos : undefined;
  protected readonly rutaNuevoEnvio = this.navegacion?.enlace(DestinoPortal.NuevoEnvio);
  protected readonly prefijo = new FormControl('', { nonNullable: true, validators: validarGuia });

  constructor() {
    this.prefijo.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.buscar(false));
    this.buscar(false);
  }

  protected get esPrefijoIncompleto(): boolean {
    const { valid, value } = this.prefijo;
    return valid && value.length > 0 && value.length < this.minimoPrefijo;
  }

  /** El límite se comunica al escribir. El resto de errores se anuncia al salir o confirmar. */
  protected get mensajeGuia(): string | null {
    if (this.prefijo.hasError('max')) {
      return MENSAJES_GUIA.maximo;
    }
    if (this.prefijo.invalid && this.prefijo.touched) {
      return MENSAJES_GUIA.formato;
    }
    return null;
  }

  /** Rechaza la entrada mixta completa para evitar que se consulte otra guía por accidente. */
  protected validarEntrada(evento: ClipboardEvent | InputEvent): void {
    const texto = 'clipboardData' in evento ? evento.clipboardData?.getData('text') : evento.data;
    if (texto && /\D/.test(texto)) {
      evento.preventDefault();
    }
  }

  protected confirmar(valor: string): void {
    // Un autocompletado puede cambiar el texto visible sin emitir el último input.
    if (valor !== this.prefijo.value) {
      this.prefijo.setValue(valor, { emitEvent: false });
    }
    this.prefijo.markAsTouched();
    this.buscar(true);
  }

  protected verTodas(campo: HTMLInputElement): void {
    this.prefijo.reset();
    campo.focus();
  }

  protected abrir({ numeroGuia, tipo }: SolicitudDocumento): void {
    const documentos = this.documentos;
    if (!documentos || this.portal?.fin?.aborted || this.ventas.estaConsultando()) return;

    // Al empezar la consulta se deshabilita el botón que deberá recuperar el foco.
    const origen = this.navegador.activeElement;
    this.ventas.consultarDocumento(numeroGuia, (envio) => {
      if (this.ciclo.destroyed || this.portal?.fin?.aborted) return;
      void documentos.abrir({ tipo, envio }).then(() => {
        if (this.ciclo.destroyed || this.portal?.fin?.aborted) return;
        if (origen instanceof HTMLElement && origen.isConnected) origen.focus();
      });
    });
  }

  private buscar(confirmada: boolean): void {
    const guia = this.prefijo.invalid || this.esPrefijoIncompleto ? null : this.prefijo.value;
    this.ventas.buscar(guia, confirmada);
  }
}
