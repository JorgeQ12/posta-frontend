import type { Routes } from '@angular/router';
import { NuevoEnvioPage } from './page/nuevo-envio.page';
import { sesionGuard } from '../../core/guards/sesion.guard';

export default [
  {
    path: '',
    component: NuevoEnvioPage,
    title: 'Posta · Nuevo envío',
    canActivate: [sesionGuard],
  },
] satisfies Routes;
