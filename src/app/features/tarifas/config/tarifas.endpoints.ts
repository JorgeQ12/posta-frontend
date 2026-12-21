import { environment } from '../../../../environments/environment';

export const ENDPOINTS_TARIFAS = {
  vigente: `${environment.apiUrl}/tarifas/vigente`,
} as const;
