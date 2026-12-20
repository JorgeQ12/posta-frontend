import { ENDPOINTS_SESION } from '../config/sesion.endpoints';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { of, tap } from 'rxjs';
import { Permiso, Sesion } from '../models/sesion.model';
import { ERRORES } from '../constants/sesion.constants';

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
    if (activa && Date.parse(activa.expiraEnUtc) > Date.now()) return of(activa);
    return this.http.get<Sesion>(this.ruta).pipe(tap((sesion) => this.establecer(sesion)));
  }

  /** Rechaza respuestas de versiones de Seguridad que aún no incluyen autorización por rol. */
  private establecer(sesion: Sesion) {
    if (!sesion?.rol || !Array.isArray(sesion.permisos)) {
      this.descartar();
      throw new Error(ERRORES.sesionIncompleta);
    }
    this.actual.set(sesion);
  }

  /** Indica si la sesión actual permite mostrar una acción. */
  tienePermiso(permiso: Permiso) {
    return this.actual()?.permisos.includes(permiso) ?? false;
  }

  /** Pide al servidor retirar la cookie y, al confirmarse, limpia la sesión local. */
  cerrar() {
    return this.http.delete<void>(this.ruta).pipe(tap(() => this.descartar()));
  }

  /** Descarta el usuario y sus permisos al cerrar o expirar la sesión. */
  descartar() {
    this.actual.set(null);
  }
}
