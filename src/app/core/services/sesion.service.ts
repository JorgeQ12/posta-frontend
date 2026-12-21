import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { of, tap } from 'rxjs';

import { ENDPOINTS_SESION } from '../config/sesion.endpoints';
import { type Sesion, SesionIncompletaError } from '../models/sesion.model';

@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly ruta = ENDPOINTS_SESION.sesion;
  private readonly actual = signal<Sesion | null>(null);
  readonly sesion = this.actual.asReadonly();

  /** Autentica al operador y conserva en memoria los datos públicos de su sesión. */
  iniciar(usuario: string, clave: string) {
    return this.http
      .post<Sesion>(this.ruta, { usuario, clave })
      .pipe(tap((sesion) => this.establecer(sesion)));
  }

  /** Reutiliza la sesión vigente o la recupera mediante la cookie del navegador. */
  recuperar() {
    const activa = this.actual();
    if (this.estaVigente(activa)) return of(activa);
    return this.http.get<Sesion>(this.ruta).pipe(tap((sesion) => this.establecer(sesion)));
  }

  /** Comprueba la identidad y el vencimiento tanto al ingresar como al cambiar de página. */
  private estaVigente(sesion: Sesion | null): sesion is Sesion {
    return !!sesion?.usuario && Date.parse(sesion.expiraEnUtc) > Date.now();
  }

  /** Guarda una sesión válida o descarta la respuesta incompleta del servidor. */
  private establecer(sesion: Sesion) {
    if (!this.estaVigente(sesion)) {
      this.descartar();
      throw new SesionIncompletaError();
    }
    this.actual.set({ usuario: sesion.usuario, expiraEnUtc: sesion.expiraEnUtc });
  }

  /** Pide al servidor retirar la cookie y, al confirmarse, limpia la sesión local. */
  cerrar() {
    return this.http.delete<void>(this.ruta).pipe(tap(() => this.descartar()));
  }

  /** Descarta los datos locales al cerrar o expirar la sesión. */
  descartar() {
    this.actual.set(null);
  }
}
