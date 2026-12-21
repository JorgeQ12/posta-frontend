import { HttpClient, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom, fromEvent, merge, Subject, takeUntil } from 'rxjs';
import { type Credenciales, ResultadoIngreso } from 'posta-mf-contrato';
import { RUTAS } from '../../config/rutas.config';
import { avisoHttp } from '../../modales/utils/aviso-http.util';
import { SESION } from '../config/endpoints-sesion.config';
import type { Sesion } from '../models/sesion.model';
import { esSesionVigente } from '../validators/sesion.validator';

/** Mantiene la cuenta activa en memoria e invalida las operaciones de otra sesión. */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly cliente = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly identidad = signal<Sesion | null>(null);
  private readonly cambios = new Subject<void>();
  private readonly canal =
    typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(SESION);
  readonly sesion = this.identidad.asReadonly();
  private revision = 0;

  constructor() {
    if (this.canal) {
      this.canal.onmessage = () => {
        this.cambiar(null);
        void this.irAIngreso();
      };
    }
    inject(DestroyRef).onDestroy(() => this.canal?.close());
  }

  /** Una respuesta anterior a un cambio de cuenta nunca recupera la sesión descartada. */
  async recuperar(): Promise<boolean> {
    if (esSesionVigente(this.identidad())) return true;
    if (this.identidad()) this.cambiar(null);
    const inicio = this.revision;
    try {
      const datos = await firstValueFrom(
        this.cliente.get<unknown>(SESION).pipe(takeUntil(this.cambios)),
      );
      if (inicio !== this.revision || !esSesionVigente(datos)) return false;
      this.cambiar(datos);
      return true;
    } catch {
      return false;
    }
  }

  /** Cancela la solicitud al cerrar Login y descarta respuestas de una cuenta reemplazada. */
  async ingresar(datos: Credenciales, fin: AbortSignal): Promise<ResultadoIngreso> {
    if (fin.aborted) return ResultadoIngreso.Cancelado;
    const inicio = this.revision;
    const cancelar = merge(this.cambios, fromEvent(fin, 'abort'));
    try {
      const identidad = await firstValueFrom(
        this.cliente.post<unknown>(SESION, datos).pipe(takeUntil(cancelar)),
      );
      if (inicio !== this.revision || fin.aborted) return ResultadoIngreso.Cancelado;
      const vigente = esSesionVigente(identidad);
      this.cambiar(vigente ? identidad : null);
      this.canal?.postMessage(null);
      if (!vigente) return ResultadoIngreso.Incompleta;
      await this.router.navigateByUrl(RUTAS.nuevoEnvio, { replaceUrl: true });
      return ResultadoIngreso.Aceptado;
    } catch (error) {
      if (inicio !== this.revision || fin.aborted) return ResultadoIngreso.Cancelado;
      if (error instanceof HttpErrorResponse) {
        if (error.status === HttpStatusCode.Unauthorized) return ResultadoIngreso.Credenciales;
        if (error.status === HttpStatusCode.Forbidden) return ResultadoIngreso.Origen;
        if (avisoHttp(error.status)) return ResultadoIngreso.Notificado;
      }
      return ResultadoIngreso.Error;
    }
  }

  /** Conserva la identidad ante un fallo recuperable para que se pueda reintentar el cierre. */
  async cerrar() {
    const original = this.identidad();
    if (!original) return;
    try {
      await firstValueFrom(this.cliente.delete<void>(SESION).pipe(takeUntil(this.cambios)));
    } catch (error) {
      if (original !== this.identidad()) return;
      if (error instanceof HttpErrorResponse && error.status === HttpStatusCode.Unauthorized) {
        this.vencer(original);
        return;
      }
      throw error;
    }
    if (original !== this.identidad()) return;
    this.cambiar(null);
    this.canal?.postMessage(null);
    await this.irAIngreso();
  }

  /** Un 401 tardío no puede expulsar a la cuenta que sustituyó a la original. */
  vencer(original: Sesion) {
    if (original !== this.identidad()) return;
    this.cambiar(null);
    void this.irAIngreso(true);
  }

  private cambiar(sesion: Sesion | null) {
    this.revision++;
    this.identidad.set(
      sesion ? { usuario: sesion.usuario, expiraEnUtc: sesion.expiraEnUtc } : null,
    );
    this.cambios.next();
  }

  private irAIngreso(expirada = false) {
    return this.router.navigate([RUTAS.ingreso], {
      replaceUrl: true,
      queryParams: expirada ? { expirada: 1 } : {},
    });
  }
}
