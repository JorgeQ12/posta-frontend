import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import type { ServicioCarga } from 'posta-mf-contrato';

/** Unifica la navegación, los montajes y las peticiones interactivas del portal. */
@Injectable({ providedIn: 'root' })
export class CargaService implements ServicioCarga {
  private readonly navegacion = inject(Router).currentNavigation;
  private readonly pendientes = signal(0);
  readonly activa = computed(() => !!this.navegacion() || this.pendientes() > 0);

  /** La finalización manual y el cierre de la visita liberan el mismo contador una sola vez. */
  iniciar(fin?: AbortSignal) {
    if (fin?.aborted) return () => {};
    this.pendientes.update((n) => n + 1);
    let pendiente = true;
    const terminar = () => {
      if (!pendiente) return;
      pendiente = false;
      fin?.removeEventListener('abort', terminar);
      this.pendientes.update((n) => n - 1);
    };
    fin?.addEventListener('abort', terminar, { once: true });
    return terminar;
  }
}
