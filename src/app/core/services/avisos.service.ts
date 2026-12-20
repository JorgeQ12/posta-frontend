import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class AvisosService {
  readonly mensaje = signal('');
  private temporizador?: ReturnType<typeof setTimeout>;

  /** Sustituye el aviso visible y reinicia su tiempo de lectura. */
  mostrar(mensaje: string) {
    clearTimeout(this.temporizador);
    this.mensaje.set(mensaje);
    this.temporizador = setTimeout(() => this.mensaje.set(''), 7500);
  }
}
