import { environment } from '../../../../environments/environment';

export const ENDPOINTS_VENTAS = {
  ventas: `${environment.apiUrl}/reportes/ventas`,
  /** Construye la URL del detalle histórico para reimprimir la guía o factura. */
  detalleEnvio: (numeroGuia: string) =>
    `${environment.apiUrl}/envios/${encodeURIComponent(numeroGuia)}`,
} as const;
