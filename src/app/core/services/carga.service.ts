import { computed, Injectable, signal } from '@angular/core';

/** Mantiene visible el indicador hasta que termine la última solicitud HTTP. */
@Injectable({ providedIn: 'root' })
export class CargaService {
  private readonly pendientes = signal(0);
  readonly activa = computed(() => this.pendientes() > 0);

  /** Registra el inicio de una petición, incluidas las que se ejecutan en paralelo. */
  iniciar() {
    this.pendientes.update((cantidad) => cantidad + 1);
  }

  /** Descuenta una petición finalizada o cancelada. */
  finalizar() {
    this.pendientes.update((cantidad) => cantidad - 1);
  }
}
