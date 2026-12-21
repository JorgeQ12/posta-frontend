import { environment } from '../../../../environments/environment';

const envios = `${environment.apiUrl}/envios`;

export const ENDPOINTS_ADMISION = {
  ciudades: `${environment.apiUrl}/ciudades`,
  clientes: `${environment.apiUrl}/clientes`,
  envios,
  cotizar: `${envios}/cotizacion`,
} as const;
