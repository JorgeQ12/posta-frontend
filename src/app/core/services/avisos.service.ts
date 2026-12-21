import { Injectable, signal } from '@angular/core';

import type { TipoAviso } from '../constants/avisos.constants';

@Injectable({ providedIn: 'root' })
export class AvisosService {
  private readonly actual = signal<TipoAviso | null>(null);
  readonly tipo = this.actual.asReadonly();
  private temporizador?: ReturnType<typeof setTimeout>;

  /** Sustituye el aviso visible y reinicia su tiempo de lectura. */
  mostrar(tipo: TipoAviso) {
    clearTimeout(this.temporizador);
    this.actual.set(tipo);
    this.temporizador = setTimeout(() => this.cerrar(), 7500);
  }

  /** Oculta el aviso y cancela su cierre automático. */
  cerrar() {
    clearTimeout(this.temporizador);
    this.actual.set(null);
  }
}
