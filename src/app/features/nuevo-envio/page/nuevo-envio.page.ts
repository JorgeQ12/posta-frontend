import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  type TemplateRef,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { LucideArrowRight, LucideCheck, LucideEraser, LucidePackage } from '@lucide/angular';
import { ICONOS } from '../../../shared/config/iconos.config';
import { finalize, interval, map, type Subscription, switchMap, timer } from 'rxjs';
import { ModalService } from '../../../shared/components/modal/services/modal.service';
import { EstadoVacioComponent } from '../../../shared/components/estado-vacio/estado-vacio.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { FORMATO } from '../../../shared/constants/formato.constants';
import { estimarCobro, excedeLimites, mismaTarifa } from '../utils/cotizacion.utils';
import type { Cobro, Envio, Persona } from '../../../shared/models/detalle-envio.model';
import type { Tarifa } from '../../tarifas/models/tarifa.model';
import { TarifasService } from '../../tarifas/services/tarifas.service';
import { DatosPaqueteComponent } from '../components/datos-paquete/datos-paquete.component';
import { DatosPersonaComponent } from '../components/datos-persona/datos-persona.component';
import { DesgloseCobroComponent } from '../components/desglose-cobro/desglose-cobro.component';
import { RevisionEnvioComponent } from '../components/revision-envio/revision-envio.component';
import { VentaConfirmadaComponent } from '../components/venta-confirmada/venta-confirmada.component';
import { INTERVALO_TARIFA_MS, PASO, ROLES_PERSONA } from '../constants/nuevo-envio.constants';
import type { Ciudad, RolPersona } from '../models/registro-envio.model';
import { AdmisionService } from '../services/admision.service';
import { BorradorEnvioService, leerPaquete } from '../services/borrador-envio.service';
import { ciudadDisponible } from '../validators/persona.validator';

@Component({
  selector: 'app-nuevo-envio',
  host: { '(window:focus)': 'actualizarTarifa()' },
  templateUrl: './nuevo-envio.page.html',
  styleUrl: './nuevo-envio.page.css',
  imports: [
    DecimalPipe,
    LucideArrowRight,
    LucideCheck,
    LucideEraser,
    LucidePackage,
    EstadoVacioComponent,
    ModalComponent,
    DatosPaqueteComponent,
    DatosPersonaComponent,
    DesgloseCobroComponent,
    RevisionEnvioComponent,
    VentaConfirmadaComponent,
  ],
})
export class NuevoEnvioPage {
  protected readonly iconos = ICONOS;
  private readonly admision = inject(AdmisionService);
  private readonly tarifas = inject(TarifasService);
  private consultaTarifa?: Subscription;
  private tarifaAutomatica?: Tarifa;
  private readonly documento = inject(DOCUMENT);
  private readonly confirmarVenta = viewChild.required<TemplateRef<unknown>>('confirmarVenta');
  private readonly destruir = inject(DestroyRef);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly inyector = inject(Injector);
  readonly borrador = inject(BorradorEnvioService);
  readonly campos = this.borrador.formulario.controls;
  readonly paso = this.borrador.paso;
  readonly pasos = PASO;
  protected readonly etapas = Object.values(PASO);
  readonly roles = ROLES_PERSONA;
  readonly formato = FORMATO;

  readonly tarifa = signal<Tarifa | null>(null);
  readonly ciudades = signal<Ciudad[] | null>(null);
  readonly errorTarifa = signal(false);
  readonly errorCiudades = signal(false);
  readonly errorPrecio = signal<{ detalle?: string; fueraDeLimites?: boolean } | null>(null);
  readonly errorVenta = signal<{ detalle?: string; rechazada?: boolean } | null>(null);
  readonly guardando = signal(false);
  readonly venta = signal<Envio | null>(null);
  protected readonly modales = inject(ModalService);
  readonly totalPorConfirmar = signal<number | null>(null);
  readonly precioAnterior = signal<number | null>(null);
  readonly cotizacion = signal<Cobro | null>(null);

  readonly paquete = toSignal(
    this.campos.paquete.valueChanges.pipe(
      map(() => leerPaquete(this.campos.paquete.getRawValue())),
    ),
    { initialValue: leerPaquete(this.campos.paquete.getRawValue()) },
  );

  readonly excedido = computed(() => {
    const tarifa = this.tarifa();
    return !!tarifa && excedeLimites(this.paquete(), tarifa);
  });
  readonly cobro = computed(() => {
    const tarifa = this.tarifa();
    if (!tarifa || !this.paqueteValido() || this.errorPrecio() || this.excedido()) return null;
    return this.cotizacion() ?? estimarCobro(this.paquete(), tarifa);
  });
  private readonly paqueteValido = toSignal(
    this.campos.paquete.statusChanges.pipe(map(() => this.campos.paquete.valid)),
    {
      initialValue: this.campos.paquete.valid,
    },
  );
  readonly consultando = computed(
    () =>
      !!this.tarifa() &&
      !this.errorTarifa() &&
      !this.excedido() &&
      this.paqueteValido() &&
      !this.cotizacion() &&
      !this.errorPrecio(),
  );

  /** Carga los catálogos y sustituye la cotización pendiente al cambiar los datos del paquete. */
  constructor() {
    this.tarifas.cambios$.pipe(takeUntilDestroyed(this.destruir)).subscribe((tarifa) => {
      this.consultaTarifa?.unsubscribe();
      this.aplicarTarifa(tarifa, true);
    });
    this.cargarTarifa();
    this.cargarCiudades();

    // Los cambios directos en la base de datos no generan un aviso entre pestañas.
    interval(INTERVALO_TARIFA_MS)
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe(() => {
        if (
          !this.documento.hidden &&
          this.paqueteValido() &&
          (this.cotizacion() || this.excedido())
        ) {
          this.actualizarTarifa();
        }
      });

    // Tanto al editar el paquete como al cambiar la tarifa se cancela la cotización anterior.
    let paqueteAnterior = this.paquete();
    effect((limpiar) => {
      const paquete = this.paquete();
      const tarifa = this.tarifa();
      const cambioPaquete = paquete !== paqueteAnterior;
      this.cotizacion.set(null);
      this.errorPrecio.set(null);
      if (cambioPaquete) {
        paqueteAnterior = paquete;
        this.precioAnterior.set(null);
      }
      if (!tarifa || this.campos.paquete.invalid) return;

      // Un tope antiguo no debe impedir descubrir que otro operador lo aumentó.
      if (excedeLimites(paquete, tarifa)) {
        if (!cambioPaquete) return;
        const espera = timer(250).subscribe(() => this.cargarTarifa(tarifa));
        limpiar(() => espera.unsubscribe());
        return;
      }

      const segundoPlano = !cambioPaquete && tarifa === this.tarifaAutomatica;
      const consulta = timer(250)
        .pipe(switchMap(() => this.admision.cotizar(paquete, segundoPlano)))
        .subscribe({
          next: (cotizacion) => {
            if (this.tarifa() !== tarifa || this.paquete() !== paquete) return;
            if (cotizacion.idTarifa !== tarifa.idTarifa) {
              if (cotizacion.idTarifa < tarifa.idTarifa) this.errorPrecio.set({});
              else this.cargarTarifa(tarifa, { idCotizado: cotizacion.idTarifa, segundoPlano });
              return;
            }
            this.errorTarifa.set(false);
            if (cotizacion.total === this.precioAnterior()) this.precioAnterior.set(null);
            this.cotizacion.set(cotizacion);
            if (estimarCobro(paquete, tarifa)?.total !== cotizacion.total) {
              this.cargarTarifa(tarifa, { segundoPlano });
            }
          },
          error: (error: HttpErrorResponse) => {
            if (this.tarifa() !== tarifa || this.paquete() !== paquete) return;
            this.errorPrecio.set({ detalle: error.error?.detail });
            if (error.status === HttpStatusCode.UnprocessableEntity)
              this.cargarTarifa(tarifa, { segundoPlano });
          },
        });
      limpiar(() => consulta.unsubscribe());
    });
  }

  /** Evita solapar la revisión periódica con una consulta en curso o el registro de la venta. */
  protected actualizarTarifa() {
    const previa = this.tarifa();
    if (!previa || this.guardando() || this.venta() || this.consultando()) return;
    if (this.consultaTarifa && !this.consultaTarifa.closed) return;
    this.cargarTarifa(previa, { segundoPlano: true });
  }

  /** Consulta la tarifa al abrir el borrador o cuando la cotización indica un cambio. */
  cargarTarifa(
    anterior?: Tarifa,
    { idCotizado, segundoPlano = false }: { idCotizado?: number; segundoPlano?: boolean } = {},
  ) {
    this.consultaTarifa?.unsubscribe();
    if (!segundoPlano) this.errorTarifa.set(false);
    const paquete = this.paquete();
    const sigueVigente = () =>
      !anterior || (this.tarifa() === anterior && this.paquete() === paquete);
    this.consultaTarifa = this.tarifas
      .vigente(segundoPlano)
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe({
        next: (tarifa) => {
          if (!sigueVigente()) return;
          // Si el catálogo aún no refleja la versión cotizada, permite volver a intentarlo.
          if (idCotizado != null && tarifa.idTarifa < idCotizado) {
            this.errorPrecio.set({});
            return;
          }
          if (anterior && mismaTarifa(anterior, tarifa)) return;
          this.aplicarTarifa(tarifa, segundoPlano);
        },
        error: () => {
          if (!sigueVigente()) return;
          if (!segundoPlano) this.errorTarifa.set(true);
          else if (idCotizado != null) this.errorPrecio.set({});
        },
      });
  }

  /** Invalida el cobro anterior y conserva los datos si los nuevos topes exigen corregir el paquete. */
  private aplicarTarifa(tarifa: Tarifa, segundoPlano: boolean) {
    const version = this.tarifa()?.idTarifa;
    if (version != null && tarifa.idTarifa < version) return;
    this.tarifaAutomatica = segundoPlano ? tarifa : undefined;
    if (
      version != null &&
      !this.guardando() &&
      this.modales.plantilla() === this.confirmarVenta()
    ) {
      this.modales.cerrar();
      this.totalPorConfirmar.set(null);
    }
    this.errorTarifa.set(false);
    if (this.paso() !== PASO.cotizacion && this.precioAnterior() === null) {
      this.precioAnterior.set(this.cotizacion()?.total ?? null);
    }
    this.cotizacion.set(null);
    this.tarifa.set(tarifa);
    this.revisarLimites();
  }

  /** Vuelve al paquete si una tarifa nueva deja el envío fuera de los límites admitidos. */
  private revisarLimites() {
    if (this.excedido() && this.paso() !== PASO.cotizacion) this.cambiarPaso(PASO.cotizacion);
  }

  /** Distingue un catálogo vacío de una consulta pendiente o fallida. */
  cargarCiudades() {
    this.ciudades.set(null);
    this.errorCiudades.set(false);
    this.admision
      .consultarCiudades()
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe({
        next: (ciudades) => this.ciudades.set(ciudades),
        error: () => this.errorCiudades.set(true),
      });
  }

  /** Comprueba que ambas ciudades puedan identificarse antes de registrar la venta. */
  protected ciudadesValidas() {
    const ciudades = this.ciudades();
    if (!ciudades?.length) return false;
    const { remitente, destinatario } = this.campos;
    return [remitente, destinatario].every((persona) =>
      ciudadDisponible(ciudades, persona.controls.idCiudad.value),
    );
  }

  /** Prepara los datos del borrador para la revisión y el registro. */
  datos() {
    const { remitente, destinatario } = this.borrador.formulario.getRawValue();
    /** Elimina espacios de la dirección y omite los nombres opcionales en blanco. */
    const persona = (p: Persona) => ({
      ...p,
      direccion: p.direccion.trim(),
      segundoNombre: p.segundoNombre || undefined,
      segundoApellido: p.segundoApellido || undefined,
    });
    return {
      remitente: persona(remitente),
      destinatario: persona(destinatario),
      paquete: this.paquete(),
    };
  }

  /** Cambia de paso y recuerda si la edición debe regresar directamente a revisión. */
  cambiarPaso(destino: number, persona?: RolPersona) {
    if (this.guardando()) return;
    this.errorVenta.set(null);
    this.borrador.editando.set(this.paso() === PASO.revision && destino !== PASO.revision);
    this.paso.set(destino);
    if (persona) this.enfocar('#' + persona + '-documento');
    else if (this.borrador.editando() && destino === PASO.cotizacion) this.enfocar('#peso');
    else this.enfocar('h1');
  }

  /** Lleva el foco al primer campo pertinente después de actualizar la vista. */
  private enfocar(selector = ':is(input, button, select)[aria-invalid="true"]:not(:disabled)') {
    afterNextRender(
      () => {
        const destino = this.elemento.nativeElement.querySelector<HTMLElement>(selector);
        destino?.focus({ preventScroll: true });
        destino?.scrollIntoView({ block: destino.ariaInvalid === 'true' ? 'center' : 'nearest' });
      },
      { injector: this.inyector },
    );
  }

  /** Mantiene habilitado el avance para mostrar errores de los campos al enviar el formulario. */
  protected avanceBloqueado() {
    if (this.guardando() || this.consultando() || this.errorPrecio() || this.errorTarifa()) {
      return true;
    }
    if (this.paso() === PASO.cotizacion) return false;
    if (!this.ciudades()?.length) return true;
    return this.paso() === PASO.revision && (!this.cotizacion() || !this.ciudadesValidas());
  }

  /** Valida el paso activo antes de avanzar o solicitar el registro de la venta. */
  avanzar(evento: Event) {
    evento.preventDefault();
    if (this.avanceBloqueado() || this.venta()) return;
    if (this.paso() === PASO.personas) {
      this.campos.remitente.markAllAsTouched();
      this.campos.destinatario.markAllAsTouched();
      if (
        !this.campos.remitente.valid ||
        !this.campos.destinatario.valid ||
        !this.ciudadesValidas()
      ) {
        this.enfocar();
        return;
      }
      this.cambiarPaso(PASO.revision);
      return;
    }
    this.campos.paquete.markAllAsTouched();
    if (this.campos.paquete.invalid || this.excedido()) {
      this.enfocar();
      return;
    }
    const precio = this.cotizacion();
    if (!precio) return;
    if (this.paso() === PASO.cotizacion) {
      this.cambiarPaso(this.borrador.editando() ? PASO.revision : PASO.personas);
      return;
    }
    if (this.borrador.formulario.valid) {
      this.totalPorConfirmar.set(precio.total);
      this.modales.abrir(this.confirmarVenta());
    }
  }

  /** Envía una sola solicitud de registro y pide una nueva aceptación si cambia el precio. */
  confirmar() {
    const totalAceptado = this.totalPorConfirmar();
    if (this.guardando()) return;
    if (
      totalAceptado === null ||
      this.paso() !== PASO.revision ||
      this.avanceBloqueado() ||
      this.cotizacion()?.total !== totalAceptado ||
      !this.borrador.formulario.valid
    ) {
      this.modales.cerrar();
      return;
    }
    const tarifaAceptada = this.tarifa();
    this.consultaTarifa?.unsubscribe();
    this.guardando.set(true);
    this.errorVenta.set(null);
    this.admision
      .registrar({ ...this.datos(), totalAceptado })
      .pipe(
        takeUntilDestroyed(this.destruir),
        finalize(() => {
          this.guardando.set(false);
          if (this.destruir.destroyed) return;
          this.modales.cerrar();
          if (!this.venta()) this.revisarLimites();
        }),
      )
      .subscribe({
        next: (envio) => {
          this.borrador.limpiar();
          this.precioAnterior.set(null);
          this.venta.set(envio);
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === HttpStatusCode.Forbidden) {
            this.errorVenta.set({ rechazada: true });
            return;
          }
          if (error.status === HttpStatusCode.Conflict && error.error?.cotizacion) {
            this.precioAnterior.set(totalAceptado);
            if (this.tarifa() === tarifaAceptada) this.cotizacion.set(error.error.cotizacion);
            return;
          }
          if (error.status === HttpStatusCode.UnprocessableEntity) {
            this.guardando.set(false);
            this.cambiarPaso(PASO.cotizacion);
            if (this.tarifa() !== tarifaAceptada) return;
            this.cotizacion.set(null);
            this.errorPrecio.set({ detalle: error.error?.detail, fueraDeLimites: true });
            if (tarifaAceptada) this.cargarTarifa(tarifaAceptada);
            return;
          }
          const errores = Object.values(error.error?.errors ?? {}).flat();
          this.errorVenta.set({ detalle: errores.join(' ') || error.error?.detail });
        },
      });
  }

  /** Descarta el borrador si el operador lo solicita y devuelve el foco al peso. */
  prepararEnvio() {
    if (!this.venta()) this.borrador.limpiar();
    this.venta.set(null);
    this.precioAnterior.set(null);
    this.errorVenta.set(null);
    this.enfocar('#peso');
  }
}
