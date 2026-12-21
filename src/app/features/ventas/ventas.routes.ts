import type { Routes } from '@angular/router';
import { VentasPage } from './page/ventas.page';
import { sesionGuard } from '../../core/guards/sesion.guard';

export default [
  {
    path: '',
    component: VentasPage,
    title: 'Posta · Ventas',
    canActivate: [sesionGuard],
  },
] satisfies Routes;
