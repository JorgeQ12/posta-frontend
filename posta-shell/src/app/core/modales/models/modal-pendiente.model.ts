import type { SolicitudModalConfirmacion, TipoModal } from 'posta-mf-contrato';

export interface AvisoHttp {
  readonly tipo: TipoModal.Error;
  readonly motivo: 'conexion' | 'servicio';
}

export interface ModalPendiente {
  readonly solicitud: SolicitudModalConfirmacion | AvisoHttp;
  readonly responder: (aceptado?: boolean) => void;
}
