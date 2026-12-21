import type { Routes } from '@angular/router';
import { SEGMENTOS } from './config/rutas.config';

export const routes: Routes = [
  { path: SEGMENTOS.ingreso, loadChildren: () => import('./features/ingreso/ingreso.routes') },
  { path: '', loadChildren: () => import('./layout/layout.routes') },
];
