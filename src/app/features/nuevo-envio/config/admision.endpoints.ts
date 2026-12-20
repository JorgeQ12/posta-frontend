import { environment } from '../../../../environments/environment';

export const ENDPOINTS_ADMISION = {
  ciudades: `${environment.apiUrl}/ciudades`,
  envios: `${environment.apiUrl}/envios`,
} as const;
