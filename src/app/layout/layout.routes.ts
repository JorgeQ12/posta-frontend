import type { Routes } from '@angular/router';
import { SEGMENTOS } from '../config/rutas.config';
import { sesionGuard } from '../core/guards/sesion.guard';
import { LayoutComponent } from './layout.component';

export default [
  {
    path: '',
    component: LayoutComponent,
    canActivateChild: [sesionGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: SEGMENTOS.nuevoEnvio },
      {
        path: SEGMENTOS.nuevoEnvio,
        loadChildren: () => import('../features/nuevo-envio/nuevo-envio.routes'),
      },
      { path: SEGMENTOS.ventas, loadChildren: () => import('../features/ventas/ventas.routes') },
      { path: SEGMENTOS.tarifas, loadChildren: () => import('../features/tarifas/tarifas.routes') },
      { path: '**', redirectTo: SEGMENTOS.nuevoEnvio },
    ],
  },
] satisfies Routes;
