import type { TipoDocumentoVenta } from 'posta-mf-contrato';
import type { ErrorVentas } from '../enums/ventas.enum';
import type { Envio } from './ventas-api.model';

/** Fila y hoja solicitadas mediante una acción del listado. */
export interface SolicitudDocumento {
  readonly numeroGuia: string;
  readonly tipo: TipoDocumentoVenta;
}

/** Una guía confirmada reemplaza el reporte. Abrir su documento conserva la lista visible. */
export type ConsultaVentas =
  | { readonly pagina: number; readonly prefijoGuia: string; readonly demorar: boolean }
  | { readonly numeroGuia: string; readonly alRecibir?: (envio: Envio) => void };

/** Conserva el número de página para reintentar o el de guía para informar su ausencia. */
export type FalloConsulta =
  | { readonly tipo: ErrorVentas.Reporte; readonly pagina: number }
  | { readonly tipo: ErrorVentas.GuiaNoEncontrada; readonly numeroGuia: string }
  | { readonly tipo: ErrorVentas.ConsultaGuia };
