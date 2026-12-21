import { DecimalPipe, formatNumber } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideArrowRight, LucideCheck } from '@lucide/angular';
import {
  DestinoPortal,
  ResultadoModal,
  TipoModal,
  type SolicitudModalConfirmacion,
} from 'posta-mf-contrato';
import { finalize, interval, type Subscription } from 'rxjs';
import { SERVICIOS_SHELL } from '../../../../core/integracion-shell/tokens/servicios-shell.token';
import { EstadoVacioComponent } from '../../../../shared/components/estado-vacio/estado-vacio.component';
import { ICONOS } from '../../../../shared/config/iconos.config';
import { FORMATO } from '../../../../shared/constants/formato.constants';
import { DatosPaqueteComponent } from '../../components/datos-paquete/datos-paquete.component';
import { DatosPersonaComponent } from '../../components/datos-persona/datos-persona.component';
import { DesgloseCobroComponent } from '../../components/desglose-cobro/desglose-cobro.component';
import { RevisionEnvioComponent } from '../../components/revision-envio/revision-envio.component';
import { VentaConfirmadaComponent } from '../../components/venta-confirmada/venta-confirmada.component';
import { PASO, ROLES_PERSONA } from '../../constants/nuevo-envio.constants';
import type { Ciudad, Envio, Tarifa } from '../../models/admision-api.model';
import type { ErrorVenta, PasoEnvio, RolPersona } from '../../models/nuevo-envio.model';
import { AdmisionService } from '../../services/admision.service';
import { BorradorEnvioService } from '../../services/borrador-envio.service';
import { CotizacionService } from '../../services/cotizacion.service';
import { ciudadDisponible } from '../../validators/persona.validator';

const INTERVALO_TARIFA_MS = 5000;

/** Coordina el ingreso, la revisión, la aceptación del precio y la emisión de documentos. */
@Component({
  selector: 'app-nuevo-envio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './nuevo-envio-page.component.html',
  styleUrl: './nuevo-envio-page.component.css',
  host: { '(window:focus)': 'actualizarTarifa()' },
  providers: [AdmisionService, BorradorEnvioService, CotizacionService],
  imports: [
    DecimalPipe,
    LucideArrowRight,
    LucideCheck,
    EstadoVacioComponent,
    DatosPaqueteComponent,
    DatosPersonaComponent,
    DesgloseCobroComponent,
    RevisionEnvioComponent,
    VentaConfirmadaComponent,
  ],
})
export class NuevoEnvioPageComponent {
  private readonly api = inject(AdmisionService);
  private readonly portal = inject(SERVICIOS_SHELL, { optional: true });
  private readonly modales =
    typeof this.portal?.modales?.mostrar === 'function' ? this.portal.modales : undefined;
  private readonly fin = inject(DestroyRef);
  private readonly documento = inject(DOCUMENT);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly inyector = inject(Injector);
  private pregunta?: { cancelar: AbortController; total?: number };
  private readonly registroEnCurso = signal(false);
  private consultaCiudades?: Subscription;

  protected readonly iconos = ICONOS;
  protected readonly formato = FORMATO;
  protected readonly pasos = PASO;
  protected readonly etapas = Object.values(PASO);
  protected readonly roles = ROLES_PERSONA;
  protected readonly borrador = inject(BorradorEnvioService);
  protected readonly campos = this.borrador.formulario.controls;
  protected readonly paso = this.borrador.paso;
  protected readonly precios = inject(CotizacionService);
  protected readonly puedeConfirmar = !!this.modales;
  protected readonly enlaceTarifas = this.portal?.navegacion?.enlace(DestinoPortal.Tarifas) ?? null;
  protected readonly ciudades = signal<readonly Ciudad[] | null>(null);
  protected readonly errorCiudades = signal(false);
  protected readonly errorVenta = signal<ErrorVenta | null>(null);
  protected readonly venta = signal<Envio | null>(null);

  /** El Shell consulta esta señal antes de permitir la salida del módulo. */
  readonly guardando = this.registroEnCurso.asReadonly();

  constructor() {
    this.cargarCiudades();
    interval(INTERVALO_TARIFA_MS)
      .pipe(takeUntilDestroyed())
      .subscribe(() => {
        if (!this.documento.hidden) {
          this.actualizarTarifa(true);
        }
      });

    effect(() => {
      if (this.precios.tarifa()) {
        untracked(() => this.revisarCambioTarifa());
      }
    });

    this.fin.onDestroy(() => {
      this.pregunta?.cancelar.abort();
      if (!this.venta()) {
        this.borrador.conservar(
          this.precios.precioAnterior() ?? this.precios.cotizacion()?.total ?? null,
        );
      }
    });
  }

  protected verTarifas(evento: MouseEvent): void {
    if (this.enlaceTarifas) {
      void this.portal?.navegacion?.ir(this.enlaceTarifas, evento);
    }
  }

  protected actualizarTarifa(periodica = false): void {
    if (!this.guardando() && !this.venta()) {
      this.precios.actualizar(periodica);
    }
  }

  private revisarCambioTarifa(): void {
    if (this.guardando() || this.venta()) {
      return;
    }
    if (this.pregunta?.total !== undefined) {
      this.pregunta.cancelar.abort();
    }
    if (this.precios.excedido() && this.paso() !== PASO.cotizacion) {
      this.cambiarPaso(PASO.cotizacion);
    }
  }

  protected cargarCiudades(): void {
    this.consultaCiudades?.unsubscribe();
    this.ciudades.set(null);
    this.errorCiudades.set(false);
    this.consultaCiudades = this.api
      .consultarCiudades()
      .pipe(takeUntilDestroyed(this.fin))
      .subscribe({
        next: (catalogo) => this.ciudades.set(catalogo),
        error: () => this.errorCiudades.set(true),
      });
  }

  protected ciudadesValidas(): boolean {
    const lista = this.ciudades();
    return (
      !!lista?.length &&
      ROLES_PERSONA.every((rol) =>
        ciudadDisponible(lista, this.campos[rol].controls.idCiudad.value),
      )
    );
  }

  protected cambiarPaso(destino: PasoEnvio, persona?: RolPersona): void {
    if (this.guardando()) {
      return;
    }
    this.errorVenta.set(null);
    this.borrador.cambiarPaso(destino);
    if (persona) {
      this.enfocar('#' + persona + '-documento');
    } else if (this.borrador.editando() && destino === PASO.cotizacion) {
      this.enfocar('#peso');
    } else {
      afterNextRender(
        () => this.elemento.nativeElement.querySelector('h1')?.scrollIntoView({ block: 'nearest' }),
        { injector: this.inyector },
      );
    }
  }

  private enfocar(selector = ':is(input,button,select).invalido:not(:disabled)'): void {
    afterNextRender(
      () => {
        const destino = this.elemento.nativeElement.querySelector<HTMLElement>(selector);
        destino?.focus({ preventScroll: true });
        destino?.scrollIntoView({
          block: destino.classList.contains('invalido') ? 'center' : 'nearest',
        });
      },
      { injector: this.inyector },
    );
  }

  protected avanceBloqueado(): boolean {
    if (
      this.guardando() ||
      this.precios.consultando() ||
      this.precios.errorTarifa() ||
      this.precios.errorPrecio()
    ) {
      return true;
    }
    if (this.paso() === PASO.cotizacion) {
      return false;
    }
    return (
      !this.ciudades()?.length ||
      (this.paso() === PASO.revision &&
        (!this.puedeConfirmar || !this.ciudadesValidas() || !this.precios.cotizacion()))
    );
  }

  protected avanzar(evento: Event): void {
    evento.preventDefault();
    if (this.avanceBloqueado() || this.venta() || this.pregunta) {
      return;
    }

    if (this.paso() === PASO.personas) {
      for (const rol of ROLES_PERSONA) {
        this.campos[rol].markAllAsTouched();
      }
      if (!this.ciudadesValidas() || ROLES_PERSONA.some((rol) => !this.campos[rol].valid)) {
        this.enfocar();
        return;
      }
      this.cambiarPaso(PASO.revision);
      return;
    }

    this.campos.paquete.markAllAsTouched();
    if (this.campos.paquete.invalid || this.precios.excedido()) {
      this.enfocar();
      return;
    }
    const precio = this.precios.cotizacion();
    if (!precio) {
      return;
    }
    if (this.paso() === PASO.cotizacion) {
      this.cambiarPaso(this.borrador.editando() ? PASO.revision : PASO.personas);
    } else if (this.borrador.formulario.valid) {
      const importe = formatNumber(precio.total, FORMATO.idioma, FORMATO.importe);
      void this.solicitar(
        {
          tipo: TipoModal.Confirmacion,
          titulo: '¿Confirmar venta por ' + FORMATO.simbolo + importe + '?',
          texto: 'Al confirmar se registrará la venta y se generarán la guía y la factura.',
          etiquetaConfirmar: 'Confirmar venta',
          icono: 'paquete',
        },
        precio.total,
      );
    }
  }

  protected solicitarLimpieza(): void {
    void this.solicitar({
      tipo: TipoModal.Confirmacion,
      titulo: '¿Limpiar los datos del envío?',
      texto:
        'Se borrarán las medidas y los datos del remitente y del destinatario. Las ventas guardadas se conservarán.',
      etiquetaConfirmar: 'Limpiar datos',
      icono: 'borrador',
    });
  }

  /** El cambio de tarifa retira la decisión anterior, incluso si el nuevo total coincide. */
  private async solicitar(solicitud: SolicitudModalConfirmacion, total?: number): Promise<void> {
    if (
      !this.modales ||
      this.portal?.fin?.aborted ||
      this.pregunta ||
      this.guardando() ||
      this.venta()
    )
      return;
    const cancelar = new AbortController();
    const tarifa = this.precios.tarifa();
    this.pregunta = { cancelar, total };
    try {
      const respuesta = await this.modales.mostrar(solicitud, cancelar.signal);
      if (
        respuesta !== ResultadoModal.Confirmado ||
        cancelar.signal.aborted ||
        this.portal?.fin?.aborted ||
        this.fin.destroyed
      )
        return;
      if (total === undefined) {
        this.prepararEnvio();
      } else if (tarifa === this.precios.tarifa()) {
        this.confirmar(total);
      }
    } finally {
      this.pregunta = undefined;
    }
  }

  /** Vuelve a comprobar el importe y el formulario antes del único POST de venta. */
  private confirmar(totalAceptado: number): void {
    const tarifa = this.precios.tarifa();
    if (
      this.paso() !== PASO.revision ||
      !tarifa ||
      this.avanceBloqueado() ||
      this.precios.cotizacion()?.total !== totalAceptado ||
      !this.borrador.formulario.valid
    ) {
      return;
    }

    this.precios.detenerRevision();
    this.registroEnCurso.set(true);
    this.errorVenta.set(null);
    const solicitud = { ...this.borrador.prepararDatos(this.precios.paquete()), totalAceptado };
    this.api
      .registrar(solicitud)
      .pipe(
        takeUntilDestroyed(this.fin),
        finalize(() => {
          if (!this.fin.destroyed) {
            this.registroEnCurso.set(false);
            this.revisarCambioTarifa();
          }
        }),
      )
      .subscribe({
        next: (envio) => {
          this.venta.set(envio);
          this.borrador.limpiar();
        },
        error: (causa: unknown) => this.resolverErrorVenta(causa, tarifa, totalAceptado),
      });
  }

  private resolverErrorVenta(causa: unknown, tarifa: Tarifa, total: number): void {
    const error = this.api.interpretarError(causa);
    if (error.rechazada) {
      this.errorVenta.set({ rechazada: true });
    } else if (error.cotizacion) {
      this.precios.recibirContrapropuesta(total, error.cotizacion, tarifa);
    } else if (error.fueraDeLimites) {
      this.registroEnCurso.set(false);
      this.cambiarPaso(PASO.cotizacion);
      this.precios.revisarLimites(tarifa, error.detalle);
    } else {
      this.errorVenta.set({ detalle: error.mensajes || error.detalle });
    }
  }

  protected prepararEnvio(): void {
    if (!this.venta()) {
      this.borrador.limpiar();
    }
    this.venta.set(null);
    this.errorVenta.set(null);
    this.enfocar('#peso');
  }
}
