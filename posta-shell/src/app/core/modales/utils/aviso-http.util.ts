import { TipoModal } from 'posta-mf-contrato';
import type { AvisoHttp } from '../models/modal-pendiente.model';

/** Solo los fallos de transporte y del servidor generan un aviso global. */
export function avisoHttp(estado: number): AvisoHttp | null {
  if (estado === 0) return { tipo: TipoModal.Error, motivo: 'conexion' };
  if (estado >= 500 && estado < 600) return { tipo: TipoModal.Error, motivo: 'servicio' };
  return null;
}
