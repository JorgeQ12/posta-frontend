import { computed, Injectable, signal } from '@angular/core';
import type { ContenidoModal } from '../models/contenido-modal.model';

/** Mantiene una sola confirmación o un error general en pantalla. */
@Injectable({ providedIn: 'root' })
export class ModalService {
  private readonly actual = signal<ContenidoModal | null>(null);
  readonly plantilla = computed(() => {
    const contenido = this.actual();
    return typeof contenido === 'string' ? null : contenido;
  });
  readonly error = computed(() => {
    const contenido = this.actual();
    return typeof contenido === 'string' ? contenido : null;
  });

  /** Evita superponer un error de red a una confirmación que ya está en curso. */
  abrir(contenido: ContenidoModal) {
    if (!this.actual()) this.actual.set(contenido);
  }

  /** Libera el contenido al cerrar o abandonar la pantalla. */
  cerrar() {
    this.actual.set(null);
  }
}
