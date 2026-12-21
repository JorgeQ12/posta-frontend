import { RUTAS } from '../../../config/rutas.config';
import type { DefinicionMf } from '../../models/definicion-mf.model';

/** Entrada pública que el Shell puede descargar antes de recuperar una cuenta. */
export const LOGIN = {
  id: 'posta-login-mf',
  titulo: 'Iniciar sesión',
  rutaBase: RUTAS.ingreso,
  remoteEntry: '/mf-login/remoteEntry.json',
} as const satisfies DefinicionMf;

/** Fuente de rutas y manifiestos de las aplicaciones de negocio. */
export const PROTEGIDOS = [
  {
    id: 'posta-admision-mf',
    titulo: 'Nuevo envío',
    rutaBase: RUTAS.nuevoEnvio,
    remoteEntry: '/mf-admision/remoteEntry.json',
  },
  {
    id: 'posta-ventas-mf',
    titulo: 'Ventas',
    rutaBase: RUTAS.ventas,
    remoteEntry: '/mf-ventas/remoteEntry.json',
  },
  {
    id: 'posta-tarifas-mf',
    titulo: 'Tarifas',
    rutaBase: RUTAS.tarifas,
    remoteEntry: '/mf-tarifas/remoteEntry.json',
  },
] as const satisfies readonly DefinicionMf[];
