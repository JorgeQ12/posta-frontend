import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, effect, ElementRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  LucideArrowLeftRight,
  LucideArrowRight,
  LucideCheck,
  LucideChevronLeft,
  LucideRotateCcw,
} from '@lucide/angular';
import { finalize, map, type Subscription, switchMap, timer } from 'rxjs';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { FORMATO } from '../../../shared/constants/formato.constants';
import { estimarCobro, excedeLimites } from '../../../shared/utils/cotizacion.utils';
import type { Cobro, Envio, Persona } from '../../../shared/models/detalle-envio.model';
import type { Tarifa } from '../../../shared/models/tarifa.model';
import { TarifasService } from '../../../shared/services/tarifas.service';
import { DatosPaqueteComponent } from '../components/datos-paquete/datos-paquete.component';
import { DatosPersonaComponent } from '../components/datos-persona/datos-persona.component';
import { DesgloseCobroComponent } from '../components/desglose-cobro/desglose-cobro.component';
import { RevisionEnvioComponent } from '../components/revision-envio/revision-envio.component';
import { VentaConfirmadaComponent } from '../components/venta-confirmada/venta-confirmada.component';
import { PASO, CAMPO, ROL } from '../constants/nuevo-envio.constants';
import type { Ciudad, RolPersona } from '../models/registro-envio.model';
import { AdmisionService } from '../services/admision.service';
import { BorradorEnvioService, leerPaquete } from '../services/borrador-envio.service';

@Component({
  selector: 'app-nuevo-envio',
  templateUrl: './nuevo-envio.page.html',
  styleUrl: './nuevo-envio.page.css',
  imports: [
    DecimalPipe,
    LucideArrowLeftRight,
    LucideArrowRight,
    LucideCheck,
    LucideChevronLeft,
    LucideRotateCcw,
    ModalComponent,
    DatosPaqueteComponent,
    DatosPersonaComponent,
    DesgloseCobroComponent,
    RevisionEnvioComponent,
    VentaConfirmadaComponent,
  ],
})
export class NuevoEnvioPage {
  private readonly admision = inject(AdmisionService);
  private readonly tarifas = inject(TarifasService);
  private consultaTarifa?: Subscription;
  private readonly destruir = inject(DestroyRef);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  readonly borrador = inject(BorradorEnvioService);
  readonly campos = this.borrador.formulario.controls;
  readonly paso = this.borrador.paso;
  readonly pasos = PASO;
  readonly campo = CAMPO;
  readonly roles = ROL;
  readonly formato = FORMATO;

  readonly tarifa = signal<Tarifa | null>(null);
  readonly ciudades = signal<Ciudad[]>([]);
  readonly errorTarifa = signal(false);
  readonly errorCiudades = signal(false);
  readonly errorPrecio = signal<{ detalle?: string; fueraDeLimites?: boolean } | null>(null);
  readonly errorVenta = signal<{ detalle?: string; rechazada?: boolean } | null>(null);
  readonly guardando = signal(false);
  readonly venta = signal<Envio | null>(null);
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
    return this.cotizacion() ?? (tarifa ? estimarCobro(this.paquete(), tarifa) : null);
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
    const ejemplo = inject(Router).currentNavigation()?.extras.state?.[CAMPO.paquete];
    if (ejemplo) {
      this.borrador.editando.set(this.paso() === PASO.revision);
      this.paso.set(PASO.cotizacion);
      this.borrador.cargarPaquete(ejemplo);
    }
    this.tarifas.cambios$.pipe(takeUntilDestroyed(this.destruir)).subscribe((tarifa) => {
      this.consultaTarifa?.unsubscribe();
      this.aplicarTarifa(tarifa);
    });
    this.cargarTarifa();
    this.cargarCiudades();

    // Tanto al editar el paquete como al cambiar la tarifa se cancela la cotización anterior.
    let paqueteAnterior = this.paquete();
    effect((limpiar) => {
      const paquete = this.paquete();
      const tarifa = this.tarifa();
      this.cotizacion.set(null);
      this.errorPrecio.set(null);
      if (paquete !== paqueteAnterior) {
        paqueteAnterior = paquete;
        this.precioAnterior.set(null);
      }
      if (!tarifa || this.campos.paquete.invalid || excedeLimites(paquete, tarifa)) return;

      const consulta = timer(250)
        .pipe(switchMap(() => this.tarifas.cotizar(paquete)))
        .subscribe({
          next: (cotizacion) => {
            if (this.tarifa() !== tarifa || this.paquete() !== paquete) return;
            if (tarifa.idTarifa != null && cotizacion.idTarifa !== tarifa.idTarifa) {
              this.cargarTarifa(tarifa);
              return;
            }
            this.errorTarifa.set(false);
            if (cotizacion.total === this.precioAnterior()) this.precioAnterior.set(null);
            this.cotizacion.set(cotizacion);
            if (estimarCobro(paquete, tarifa)?.total !== cotizacion.total) {
              this.cargarTarifa(tarifa);
            }
          },
          error: (error: HttpErrorResponse) => {
            if (this.tarifa() !== tarifa || this.paquete() !== paquete) return;
            this.errorPrecio.set({ detalle: error.error?.detail });
          },
        });
      limpiar(() => consulta.unsubscribe());
    });
  }

  /** Consulta la tarifa al abrir el borrador o cuando la cotización indica un cambio. */
  cargarTarifa(anterior?: Tarifa) {
    this.consultaTarifa?.unsubscribe();
    this.errorTarifa.set(false);
    const paquete = this.paquete();
    const sigueVigente = () =>
      !anterior || (this.tarifa() === anterior && this.paquete() === paquete);
    this.consultaTarifa = this.tarifas
      .vigente()
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe({
        next: (tarifa) => {
          if (!sigueVigente()) return;
          if (anterior && anterior.idTarifa === tarifa.idTarifa) {
            if (!this.cotizacion()) this.errorPrecio.set({});
            return;
          }
          this.aplicarTarifa(tarifa);
        },
        error: () => {
          if (sigueVigente()) this.errorTarifa.set(true);
        },
      });
  }

  /** Invalida el cobro anterior y conserva los datos si los nuevos topes exigen corregir el paquete. */
  private aplicarTarifa(tarifa: Tarifa) {
    const version = this.tarifa()?.idTarifa;
    if (version != null && tarifa.idTarifa != null && tarifa.idTarifa < version) return;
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

  /** Carga la lista de ciudades y permite reintentar si falta el catálogo. */
  cargarCiudades() {
    this.errorCiudades.set(false);
    this.admision
      .consultarCiudades()
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe({
        next: (ciudades) => {
          this.ciudades.set(ciudades);
          this.errorCiudades.set(!ciudades.length);
        },
        error: () => this.errorCiudades.set(true),
      });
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
  cambiarPaso(destino: number, enfocar?: RolPersona | typeof CAMPO.paquete) {
    if (this.guardando()) return;
    this.errorVenta.set(null);
    this.borrador.editando.set(this.paso() === PASO.revision && destino !== PASO.revision);
    this.paso.set(destino);
    const selector = !enfocar
      ? 'h1'
      : enfocar === CAMPO.paquete
        ? '#peso'
        : '#' + enfocar + '-tipoDocumento';
    this.enfocar(selector);
  }

  /** Lleva el foco al primer campo pertinente después de actualizar la vista. */
  private enfocar(selector: string) {
    requestAnimationFrame(() => {
      const destino = this.elemento.nativeElement.querySelector<HTMLElement>(selector);
      destino?.focus({ preventScroll: true });
      destino?.scrollIntoView({ block: 'nearest' });
    });
  }

  /** Valida el paso activo antes de avanzar o solicitar el registro de la venta. */
  avanzar(evento: Event) {
    evento.preventDefault();
    if (this.guardando() || this.venta()) return;
    if (this.paso() === PASO.personas) {
      this.campos.remitente.markAllAsTouched();
      this.campos.destinatario.markAllAsTouched();
      if (this.campos.remitente.invalid || this.campos.destinatario.invalid) {
        this.enfocar('[aria-invalid="true"]');
        return;
      }
      if (!this.ciudades().length) return;
      this.cambiarPaso(PASO.revision);
      return;
    }
    this.campos.paquete.markAllAsTouched();
    if (this.campos.paquete.invalid || this.excedido()) {
      this.enfocar('[aria-invalid="true"]');
      return;
    }
    const precio = this.cotizacion();
    if (!precio) return;
    if (this.paso() === PASO.cotizacion) {
      this.cambiarPaso(this.borrador.editando() ? PASO.revision : PASO.personas);
      return;
    }
    if (this.borrador.formulario.valid) this.confirmar(precio.total);
  }

  /** Envía una sola solicitud de registro y pide una nueva aceptación si cambia el precio. */
  private confirmar(totalAceptado: number) {
    const tarifaAceptada = this.tarifa();
    this.guardando.set(true);
    this.errorVenta.set(null);
    this.admision
      .registrar({ ...this.datos(), totalAceptado })
      .pipe(
        takeUntilDestroyed(this.destruir),
        finalize(() => {
          this.guardando.set(false);
          if (!this.destruir.destroyed && !this.venta()) this.revisarLimites();
        }),
      )
      .subscribe({
        next: (envio) => {
          this.borrador.limpiar();
          this.venta.set(envio);
        },
        error: (error: HttpErrorResponse) => {
          if (error.status === 403) {
            this.errorVenta.set({ rechazada: true });
            return;
          }
          if (error.status === 409 && error.error?.cotizacion) {
            this.precioAnterior.set(totalAceptado);
            if (this.tarifa() === tarifaAceptada) this.cotizacion.set(error.error.cotizacion);
            return;
          }
          if (error.status === 422) {
            this.guardando.set(false);
            this.cambiarPaso(PASO.cotizacion);
            if (this.tarifa() !== tarifaAceptada) return;
            this.cotizacion.set(null);
            this.errorPrecio.set({ detalle: error.error?.detail, fueraDeLimites: true });
            return;
          }
          const errores = Object.values(error.error?.errors ?? {}).flat();
          this.errorVenta.set({ detalle: errores.join(' ') || error.error?.detail });
        },
      });
  }

  /** Cierra la confirmación y deja listo un nuevo envío con el foco en el peso. */
  reiniciar() {
    this.borrador.limpiar();
    this.venta.set(null);
    this.errorVenta.set(null);
    this.enfocar('#peso');
  }
}
