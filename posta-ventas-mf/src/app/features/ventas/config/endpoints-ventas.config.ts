import { environment } from '../../../../environments/environment';

/** El reporte paginado y los documentos históricos se consultan en Admisión. */
export const ENDPOINTS_VENTAS = {
  reporte: `${environment.apiUrl}/reportes/ventas`,
  envio: (numeroGuia: string) => `${environment.apiUrl}/envios/${encodeURIComponent(numeroGuia)}`,
} as const;
