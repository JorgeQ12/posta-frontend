import { environment } from '../../../../environments/environment';

/** La API publica la consulta y la actualización en el mismo recurso versionado. */
export const ENDPOINTS_TARIFAS = {
  vigente: `${environment.apiUrl}/tarifas/vigente`,
} as const;
