import type { Routes } from '@angular/router';
import { NuevoEnvioPage } from './page/nuevo-envio.page';

export default [
  {
    path: '',
    component: NuevoEnvioPage,
    title: 'Posta · Nuevo envío',
  },
] satisfies Routes;
