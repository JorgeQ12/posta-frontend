import type { ContextoShell } from './contexto-shell.model.js';
import type { ServiciosShell } from '../servicios/servicios-shell.model.js';

/** Entrada pública de un remoto de Posta. Cada llamada crea una instancia independiente. */
export interface ModuloMicrofrontend {
  /** Prepara una aplicación en el nodo que el Shell reserva para esta visita. */
  montar(raiz: HTMLElement, contexto: ContextoShell, servicios: ServiciosShell): Promise<Montaje>;
}

/** Recursos de una sola visita, nunca de la descarga compartida del remoto. */
export interface Montaje {
  /** Recibe la primera activación y los cambios posteriores sin recrear la aplicación. */
  actualizar(contexto: ContextoShell): undefined;
  /** Protege operaciones en curso como el registro de una venta. */
  puedeSalir?(): boolean;
  /** Libera la aplicación incluso si la visita termina antes de activarse. Admite repetición. */
  desmontar(): void | Promise<void>;
}
