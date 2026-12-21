import { Injectable, signal } from '@angular/core';
import type { DocumentoVenta } from 'posta-mf-contrato';
import type { DocumentoAbierto } from '../models/documento-abierto.model';

/** Mantiene el documento solo mientras esté abierto en la visita que lo solicitó. */
@Injectable({ providedIn: 'root' })
export class DocumentosService {
  private readonly abierto = signal<DocumentoAbierto | null>(null);
  readonly actual = this.abierto.asReadonly();

  abrir(vista: DocumentoVenta, fin: AbortSignal): Promise<void> {
    if (fin.aborted || this.abierto()) return Promise.resolve();

    return new Promise<void>((resolver) => {
      const cerrar = () => {
        if (this.abierto()?.cerrar !== cerrar) return;
        fin.removeEventListener('abort', cerrar);
        this.abierto.set(null);
        resolver();
      };
      this.abierto.set({ vista, cerrar });
      fin.addEventListener('abort', cerrar, { once: true });
    });
  }
}
