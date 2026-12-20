import type { Routes } from '@angular/router';
import { SEGMENTOS } from './config/rutas.config';

export const routes: Routes = [
  { path: SEGMENTOS.ingreso, loadChildren: () => import('./features/ingreso/ingreso.routes') },
  {
    path: SEGMENTOS.nuevoEnvio,
    loadChildren: () => import('./features/nuevo-envio/nuevo-envio.routes'),
  },
  { path: SEGMENTOS.ventas, loadChildren: () => import('./features/ventas/ventas.routes') },
  { path: SEGMENTOS.tarifas, loadChildren: () => import('./features/tarifas/tarifas.routes') },
  { path: '**', redirectTo: SEGMENTOS.nuevoEnvio },
];
