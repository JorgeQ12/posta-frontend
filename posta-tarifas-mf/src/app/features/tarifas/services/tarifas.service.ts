import { HttpClient, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { map, type Subscription } from 'rxjs';
import { SERVICIOS_SHELL } from '../../../core/integracion-shell/tokens/servicios-shell.token';
import { ENDPOINTS_TARIFAS } from '../config/endpoints-tarifas.config';
import { ErrorTarifa, ModoTarifa } from '../enums/tarifa.enum';
import type { Tarifa } from '../models/tarifa.model';
import { esTarifa } from '../validators/tarifa.validator';

function leerRespuesta(dato: unknown): Tarifa {
  if (!esTarifa(dato)) {
    throw new Error('La respuesta no contiene una tarifa válida.');
  }
  return dato;
}

function clasificarError(error: unknown): ErrorTarifa {
  if (error instanceof HttpErrorResponse) {
    switch (error.status) {
      case HttpStatusCode.Forbidden:
        return ErrorTarifa.AccesoDenegado;
      case HttpStatusCode.Conflict:
        return ErrorTarifa.Conflicto;
      case HttpStatusCode.BadRequest:
      case HttpStatusCode.UnprocessableEntity:
        return ErrorTarifa.DatosInvalidos;
    }
  }
  return ErrorTarifa.General;
}

/** Mantiene una versión confirmada por visita y protege la edición frente a cambios de otras pestañas. */
@Injectable()
export class TarifasService {
  private readonly http = inject(HttpClient);
  private readonly destruccion = inject(DestroyRef);
  private readonly modo = signal<ModoTarifa>(ModoTarifa.Consulta);
  private readonly vigente = signal<Tarifa | null | undefined>(undefined);
  private readonly fallo = signal<ErrorTarifa | null>(null);
  private readonly cambios = inject(SERVICIOS_SHELL, { optional: true })?.cambiosTarifa;
  private lectura?: Subscription;
  private cambioEnLectura?: Tarifa;

  /** Mientras se consulta vale undefined. Si falla, null permite distinguir el reintento. */
  readonly tarifa = this.vigente.asReadonly();
  readonly error = this.fallo.asReadonly();
  readonly guardando = computed(() => this.modo() === ModoTarifa.Guardado);
  readonly editando = computed(() => this.modo() === ModoTarifa.Edicion || this.guardando());
  readonly actualizada = computed(() => this.modo() === ModoTarifa.Confirmacion);
  readonly bloqueado = computed(
    () =>
      this.guardando() ||
      this.error() === ErrorTarifa.Conflicto ||
      this.error() === ErrorTarifa.AccesoDenegado,
  );

  constructor() {
    if (this.cambios) {
      const retirar = this.cambios.suscribir((dato) => this.recibirCambio(dato));
      this.destruccion.onDestroy(retirar);
    }
  }

  /** Descarta la lectura anterior y deja el reintento en manos del operador si falla la API. */
  recargar(): void {
    if (this.guardando()) {
      return;
    }
    this.lectura?.unsubscribe();
    this.modo.set(ModoTarifa.Consulta);
    this.vigente.set(undefined);
    this.fallo.set(null);
    this.lectura = this.http
      .get<unknown>(ENDPOINTS_TARIFAS.vigente)
      .pipe(map(leerRespuesta), takeUntilDestroyed(this.destruccion))
      .subscribe({
        next: (vigente) => {
          const cambio = this.cambioEnLectura;
          this.cambioEnLectura = undefined;
          this.vigente.set(cambio && cambio.idTarifa > vigente.idTarifa ? cambio : vigente);
        },
        error: (error: unknown) => {
          this.cambioEnLectura = undefined;
          this.fallo.set(clasificarError(error));
          this.vigente.set(null);
        },
      });
  }

  /** La versión de partida permanece intacta mientras se edita el borrador. */
  editar(): void {
    if (this.vigente() && !this.editando()) {
      this.fallo.set(null);
      this.modo.set(ModoTarifa.Edicion);
    }
  }

  /** Tras un conflicto, descartar el borrador exige recuperar la nueva versión. */
  cancelar(): void {
    if (this.guardando()) {
      return;
    }
    if (this.error() === ErrorTarifa.Conflicto) {
      this.recargar();
      return;
    }
    this.modo.set(ModoTarifa.Consulta);
    this.fallo.set(null);
  }

  /**
   * Guarda una sola vez la versión editada. Un rechazo conserva el borrador.
   * Solo avisa a las demás pestañas y a la página después de validar la respuesta.
   */
  guardar(propuesta: Tarifa, alConfirmar: () => void): void {
    if (!this.editando() || this.bloqueado() || propuesta.idTarifa !== this.vigente()?.idTarifa) {
      return;
    }

    this.modo.set(ModoTarifa.Guardado);
    this.fallo.set(null);
    this.http
      .put<unknown>(ENDPOINTS_TARIFAS.vigente, propuesta)
      .pipe(map(leerRespuesta), takeUntilDestroyed(this.destruccion))
      .subscribe({
        next: (confirmada) => {
          this.vigente.set(confirmada);
          this.modo.set(ModoTarifa.Confirmacion);
          this.cambios?.publicar?.(confirmada);
          alConfirmar();
        },
        error: (error: unknown) => {
          this.fallo.set(clasificarError(error));
          this.modo.set(ModoTarifa.Edicion);
        },
      });
  }

  /** Un aviso de otra pestaña solo puede actualizar una tarifa ya consultada con permiso. */
  private recibirCambio(dato: unknown): void {
    const actual = this.vigente();
    if (actual === null || this.guardando() || !esTarifa(dato)) return;
    if (actual === undefined) {
      if (!this.cambioEnLectura || dato.idTarifa > this.cambioEnLectura.idTarifa) {
        this.cambioEnLectura = dato;
      }
      return;
    }
    if (dato.idTarifa <= actual.idTarifa) return;
    if (this.editando()) {
      this.fallo.set(ErrorTarifa.Conflicto);
      return;
    }
    this.vigente.set(dato);
    this.fallo.set(null);
    this.modo.set(ModoTarifa.Consulta);
  }
}
