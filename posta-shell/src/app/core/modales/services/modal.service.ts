import { computed, Injectable, signal, type TemplateRef } from '@angular/core';
import {
  ResultadoModal,
  TipoModal,
  type ServicioModales,
  type SolicitudModal,
} from 'posta-mf-contrato';
import type { ModalPendiente } from '../models/modal-pendiente.model';
import { avisoHttp } from '../utils/aviso-http.util';

/** Una visita retirada puede cerrar un aviso, pero nunca confirmar una acción. */
export function resultadoDescarte(tipo: TipoModal) {
  return tipo === TipoModal.Confirmacion ? ResultadoModal.Cancelado : ResultadoModal.Cerrado;
}

/** El Shell presenta una solicitud a la vez y resuelve las demás en orden de llegada. */
@Injectable({ providedIn: 'root' })
export class ModalService implements ServicioModales {
  private readonly cola = signal<readonly ModalPendiente[]>([]);
  private readonly cierreSesion = signal<TemplateRef<unknown> | null>(null);
  readonly plantilla = this.cierreSesion.asReadonly();
  /** El bucle de la vista crea un diálogo distinto al cambiar la primera solicitud de la cola. */
  readonly visibles = computed(() => this.cola().slice(0, 1));

  /** El cierre de sesión conserva su formulario de reintento, incluso ante un fallo de red. */
  abrirCierreSesion(plantilla: TemplateRef<unknown>) {
    if (!this.cola().length && !this.plantilla()) this.cierreSesion.set(plantilla);
  }

  /** Al retirar una solicitud se libera su promesa sin autorizar la acción pendiente. */
  mostrar(solicitud: SolicitudModal, fin?: AbortSignal): Promise<ResultadoModal> {
    const descarte = resultadoDescarte(solicitud.tipo);
    if (fin?.aborted || this.plantilla()) return Promise.resolve(descarte);
    const contenido =
      solicitud.tipo === TipoModal.Error ? avisoHttp(solicitud.estado) : { ...solicitud };
    if (!contenido) return Promise.resolve(ResultadoModal.Cerrado);
    if (
      contenido.tipo === TipoModal.Error &&
      this.cola().some(
        ({ solicitud: aviso }) =>
          aviso.tipo === TipoModal.Error && aviso.motivo === contenido.motivo,
      )
    ) {
      return Promise.resolve(ResultadoModal.Cerrado);
    }

    return new Promise((resolver) => {
      const retirar = () => pendiente.responder();
      const pendiente: ModalPendiente = {
        solicitud: contenido,
        responder: (aceptado = false) => {
          const posicion = this.cola().indexOf(pendiente);
          if (posicion === -1 || (aceptado && posicion !== 0)) return;
          fin?.removeEventListener('abort', retirar);
          this.cola.update((cola) => cola.filter((otro) => otro !== pendiente));
          resolver(
            aceptado && contenido.tipo === TipoModal.Confirmacion && !fin?.aborted
              ? ResultadoModal.Confirmado
              : descarte,
          );
        },
      };
      this.cola.update((cola) => [...cola, pendiente]);
      fin?.addEventListener('abort', retirar, { once: true });
    });
  }

  /** Al salir de la página también se descartan las solicitudes aún no presentadas. */
  cerrar() {
    this.cierreSesion.set(null);
    for (const pendiente of this.cola()) pendiente.responder();
  }
}
