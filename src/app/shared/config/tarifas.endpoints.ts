import { environment } from '../../../environments/environment';

export const ENDPOINTS_TARIFAS = {
  vigente: `${environment.apiUrl}/tarifas/vigente`,
  cotizar: `${environment.apiUrl}/envios/cotizacion`,
} as const;
