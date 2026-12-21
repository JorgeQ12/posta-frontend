import { environment } from '../../../../environments/environment';

const base = environment.apiUrl;

/** Operaciones de lectura y registro disponibles en el flujo de admisión. */
export const ENDPOINTS_ADMISION = {
  ciudades: base + '/ciudades',
  clientes: base + '/clientes',
  vigente: base + '/tarifas/vigente',
  cotizar: base + '/envios/cotizacion',
  registrar: base + '/envios',
} as const;
