import { HttpClient } from '@angular/common/http';
import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { of, Subject, takeUntil, tap } from 'rxjs';

import { RUTAS } from '../../config/rutas.config';
import { ENDPOINTS_SESION } from '../config/sesion.endpoints';
import { type Credenciales, type Sesion, SesionIncompletaError } from '../models/sesion.model';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly ruta = ENDPOINTS_SESION.sesion;
  private readonly canal =
    typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(this.ruta);
  private readonly finSesion = new Subject<void>();
  readonly finSesion$ = this.finSesion.asObservable();
  private readonly actual = signal<Sesion | null>(null);
  readonly sesion = this.actual.asReadonly();

  /** Vuelve a Ingreso cuando otra pestaña sustituye o elimina la cookie compartida. */
  constructor() {
    if (!this.canal) return;
    const router = inject(Router);
    this.canal.onmessage = () => {
      this.descartar();
      void router.navigateByUrl(RUTAS.ingreso, { replaceUrl: true });
    };
    inject(DestroyRef).onDestroy(() => this.canal?.close());
  }

  /** Autentica al operador y conserva en memoria los datos públicos de su sesión. */
  iniciar(credenciales: Credenciales) {
    return this.http.post<Sesion>(this.ruta, credenciales).pipe(
      tap((sesion) => {
        this.notificarCambioDeSesion();
        this.establecer(sesion);
      }),
    );
  }

  /** Reutiliza la sesión vigente o la recupera mediante la cookie del navegador. */
  recuperar() {
    const activa = this.actual();
    if (activa) {
      if (this.estaVigente(activa)) return of(activa);
      this.descartar();
    }
    return this.http.get<Sesion>(this.ruta).pipe(
      takeUntil(this.finSesion$),
      tap((sesion) => this.establecer(sesion)),
    );
  }

  /** Comprueba la identidad y el vencimiento tanto al ingresar como al cambiar de página. */
  private estaVigente(sesion: Sesion | null): sesion is Sesion {
    return (
      typeof sesion?.usuario === 'string' &&
      sesion.usuario.trim().length > 0 &&
      typeof sesion.expiraEnUtc === 'string' &&
      Date.parse(sesion.expiraEnUtc) > Date.now()
    );
  }

  /** Guarda una sesión válida o descarta la respuesta incompleta del servidor. */
  private establecer(sesion: Sesion) {
    if (!this.estaVigente(sesion)) throw new SesionIncompletaError();
    this.actual.set({ usuario: sesion.usuario, expiraEnUtc: sesion.expiraEnUtc });
  }

  /** Pide al servidor retirar la cookie y, al confirmarse, limpia la sesión local. */
  cerrar() {
    return this.http.delete<void>(this.ruta).pipe(tap(() => this.notificarCambioDeSesion()));
  }

  /** Invalida la sesión anterior y avisa a las demás pestañas sin compartir datos de la cuenta. */
  private notificarCambioDeSesion() {
    this.descartar();
    this.canal?.postMessage(null);
  }

  /** Retira la identidad y libera los datos de trabajo antes de abrir otra sesión. */
  descartar() {
    this.actual.set(null);
    this.finSesion.next();
  }
}
