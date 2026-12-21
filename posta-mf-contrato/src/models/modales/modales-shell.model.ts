import type { ResultadoModal } from '../../enums/modales/resultado-modal.enum.js';
import type { TipoModal } from '../../enums/modales/tipo-modal.enum.js';

/** El MF aporta texto plano. El Shell elige los componentes y controla las acciones. */
export interface SolicitudModalConfirmacion {
  readonly tipo: TipoModal.Confirmacion;
  readonly titulo: string;
  readonly texto: string;
  readonly etiquetaConfirmar: string;
  readonly icono: 'paquete' | 'borrador';
}

/** En un fallo HTTP se entrega solo el estado para que el Shell decida si requiere aviso. */
export type SolicitudModal =
  SolicitudModalConfirmacion | { readonly tipo: TipoModal.Error; readonly estado: number };

/** La visita o el propio MF pueden retirar una solicitud que perdió vigencia. */
export interface ServicioModales {
  mostrar(solicitud: SolicitudModal, cancelar?: AbortSignal): Promise<ResultadoModal>;
}
