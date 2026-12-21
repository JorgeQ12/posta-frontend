import type { Routes } from '@angular/router';
import { TarifasPage } from './page/tarifas.page';
import { sesionGuard } from '../../core/guards/sesion.guard';

export default [
  {
    path: '',
    component: TarifasPage,
    title: 'Posta · Tarifas',
    canActivate: [sesionGuard],
  },
] satisfies Routes;
