import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type Subscription, switchMap, timer } from 'rxjs';
import { SERVICIOS_SHELL } from '../../../core/integracion-shell/tokens/servicios-shell.token';
import { PASO } from '../constants/nuevo-envio.constants';
import type { Cobro, Cotizacion, Paquete, Tarifa } from '../models/admision-api.model';
import type { ErrorPrecio } from '../models/nuevo-envio.model';
import { estimarCobro, evaluarLimites, mismaTarifa } from '../utils/cotizacion.utils';
import { esTarifa } from '../validators/admision-api.validator';
import { leerPaquete } from '../validators/paquete.validator';
import { AdmisionService } from './admision.service';
import { BorradorEnvioService } from './borrador-envio.service';

const ESPERA_COTIZACION_MS = 250;

/** Coordina las cotizaciones con las revisiones de la tarifa y las ediciones del paquete. */
@Injectable()
export class CotizacionService {
  private readonly api = inject(AdmisionService);
  private readonly borrador = inject(BorradorEnvioService);
  private readonly cambiosTarifa = inject(SERVICIOS_SHELL, { optional: true })?.cambiosTarifa;
  private readonly fin = inject(DestroyRef);
  private readonly grupo = this.borrador.formulario.controls.paquete;
  private peticionTarifa?: Subscription;
  private peticionPrecio?: Subscription;
  private lecturaAutorizada = false;
  private cambioEnLectura?: Tarifa;

  private readonly paqueteActual = signal(leerPaquete(this.grupo.getRawValue()));
  private readonly valido = signal(this.grupo.valid);
  private readonly tarifaVigente = signal<Tarifa | null>(null);
  private readonly cobroOficial = signal<Cobro | null>(null);
  private readonly falloTarifa = signal(false);
  private readonly falloPrecio = signal<ErrorPrecio | null>(null);
  private readonly totalAnterior = signal(this.borrador.totalRestaurado);

  readonly paquete = this.paqueteActual.asReadonly();
  readonly tarifa = this.tarifaVigente.asReadonly();
  /** Único importe confirmable. Una contrapropuesta 409 solo contiene el desglose. */
  readonly cotizacion = this.cobroOficial.asReadonly();
  readonly errorTarifa = this.falloTarifa.asReadonly();
  readonly errorPrecio = this.falloPrecio.asReadonly();
  readonly precioAnterior = this.totalAnterior.asReadonly();

  readonly excedido = computed(() => {
    const vigente = this.tarifa();
    return !!vigente && evaluarLimites(this.paquete(), vigente).excedido;
  });

  readonly cobro = computed(() => {
    const vigente = this.tarifa();
    if (!vigente || !this.valido() || this.excedido() || this.errorPrecio()) {
      return null;
    }
    return this.cotizacion() ?? estimarCobro(this.paquete(), vigente);
  });

  readonly consultando = computed(
    () =>
      !!this.tarifa() &&
      this.valido() &&
      !this.excedido() &&
      !this.cotizacion() &&
      !this.errorPrecio() &&
      !this.errorTarifa(),
  );

  constructor() {
    this.grupo.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.paqueteActual.set(leerPaquete(this.grupo.getRawValue()));
      this.valido.set(this.grupo.valid);
      this.totalAnterior.set(null);
      this.programarPrecio(false, true);
    });
    this.grupo.statusChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.valido.set(this.grupo.valid);
    });

    const retirar = this.cambiosTarifa?.suscribir((dato) => {
      if (!esTarifa(dato)) return;
      if (this.lecturaAutorizada) {
        this.aplicarTarifa(dato, true);
      } else if (
        this.peticionTarifa?.closed === false &&
        (!this.cambioEnLectura || dato.idTarifa > this.cambioEnLectura.idTarifa)
      ) {
        this.cambioEnLectura = dato;
      }
    });
    if (retirar) this.fin.onDestroy(retirar);
    this.cargarTarifa();
  }

  /** En segundo plano solo revisa una tarifa vigente si no hay otra consulta pendiente. */
  actualizar(periodica: boolean): void {
    const vigente = this.tarifa();
    if (!vigente || this.consultando() || this.peticionTarifa?.closed === false) {
      return;
    }
    if (periodica && (!this.valido() || (!this.cotizacion() && !this.excedido()))) {
      return;
    }
    this.cargarTarifa(vigente, true);
  }

  /** Impide que la revisión periódica cambie el importe durante el registro. */
  detenerRevision(): void {
    this.peticionTarifa?.unsubscribe();
  }

  /** La versión del catálogo debe alcanzar como mínimo la versión de la respuesta al cotizar. */
  cargarTarifa(anterior?: Tarifa, fondo = false, versionCotizada?: number): void {
    this.detenerRevision();
    const paquete = this.paquete();
    const vigente = () => !anterior || (anterior === this.tarifa() && paquete === this.paquete());
    if (!fondo) {
      this.falloTarifa.set(false);
    }
    this.peticionTarifa = this.api
      .consultarTarifa(fondo)
      .pipe(takeUntilDestroyed(this.fin))
      .subscribe({
        next: (respuesta) => {
          // Un cambio concurrente solo se aplica tras una lectura autorizada.
          this.lecturaAutorizada = true;
          const cambio = this.cambioEnLectura;
          this.cambioEnLectura = undefined;
          const tarifa = cambio && cambio.idTarifa > respuesta.idTarifa ? cambio : respuesta;
          if (!vigente()) {
            return;
          }
          if (versionCotizada !== undefined && tarifa.idTarifa < versionCotizada) {
            this.falloPrecio.set({});
            return;
          }
          this.aplicarTarifa(tarifa, fondo, !anterior);
        },
        error: (causa: unknown) => {
          this.cambioEnLectura = undefined;
          if (this.api.interpretarError(causa).rechazada) this.lecturaAutorizada = false;
          if (!vigente()) {
            return;
          }
          if (!fondo) {
            this.falloTarifa.set(true);
          } else if (versionCotizada !== undefined) {
            this.falloPrecio.set({});
          }
        },
      });
  }

  private aplicarTarifa(nueva: Tarifa, fondo: boolean, forzar = false): void {
    const actual = this.tarifa();
    if (actual && (nueva.idTarifa < actual.idTarifa || (!forzar && mismaTarifa(actual, nueva)))) {
      return;
    }
    this.detenerRevision();
    if (this.borrador.paso() !== PASO.cotizacion && this.precioAnterior() === null) {
      this.totalAnterior.set(this.cotizacion()?.total ?? null);
    }
    this.falloTarifa.set(false);
    this.tarifaVigente.set(nueva);
    this.programarPrecio(fondo, false);
  }

  private programarPrecio(fondo: boolean, edicion: boolean): void {
    this.peticionPrecio?.unsubscribe();
    this.cobroOficial.set(null);
    this.falloPrecio.set(null);
    const tarifa = this.tarifa();
    const paquete = this.paquete();
    if (!tarifa || !this.valido()) {
      return;
    }

    const espera = timer(ESPERA_COTIZACION_MS);
    if (this.excedido()) {
      // Un aumento de los topes en otra estación puede permitir el paquete recién escrito.
      if (edicion) {
        this.peticionPrecio = espera.pipe(takeUntilDestroyed(this.fin)).subscribe(() => {
          this.cargarTarifa(tarifa);
        });
      }
      return;
    }

    this.peticionPrecio = espera
      .pipe(
        switchMap(() => this.api.cotizar(paquete, fondo)),
        takeUntilDestroyed(this.fin),
      )
      .subscribe({
        next: (respuesta) => this.recibirPrecio(respuesta, tarifa, paquete, fondo),
        error: (causa: unknown) => {
          const { detalle, fueraDeLimites } = this.api.interpretarError(causa);
          this.falloPrecio.set({ detalle });
          if (fueraDeLimites) {
            this.cargarTarifa(tarifa, fondo);
          }
        },
      });
  }

  private recibirPrecio(
    precio: Cotizacion,
    tarifa: Tarifa,
    paquete: Paquete,
    fondo: boolean,
  ): void {
    if (precio.idTarifa < tarifa.idTarifa) {
      this.falloPrecio.set({});
      return;
    }
    if (precio.idTarifa > tarifa.idTarifa) {
      this.cargarTarifa(tarifa, fondo, precio.idTarifa);
      return;
    }
    this.falloTarifa.set(false);
    if (precio.total === this.precioAnterior()) {
      this.totalAnterior.set(null);
    }
    this.cobroOficial.set(precio);
    if (estimarCobro(paquete, tarifa)?.total !== precio.total) {
      this.cargarTarifa(tarifa, fondo);
    }
  }

  /** Muestra la contrapropuesta del servidor sin confirmar de nuevo en nombre del operador. */
  recibirContrapropuesta(aceptado: number, precio: Cobro, anterior: Tarifa): void {
    this.totalAnterior.set(aceptado);
    if (this.tarifa() === anterior) {
      this.cobroOficial.set(precio);
    }
  }

  /** Un rechazo por límites obliga a verificar las medidas frente al catálogo actualizado. */
  revisarLimites(anterior: Tarifa, detalle?: string): void {
    if (this.tarifa() === anterior) {
      this.cobroOficial.set(null);
      this.falloPrecio.set({ detalle, fueraDeLimites: true });
      this.cargarTarifa(anterior);
    }
  }
}
