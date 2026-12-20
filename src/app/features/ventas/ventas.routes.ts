import type { Routes } from '@angular/router';
import { VentasPage } from './page/ventas.page';
import { NAVEGACION } from '../../shared/constants/navegacion.constants';
import { FORMATO } from '../../shared/constants/formato.constants';
import { sesionGuard } from '../../core/guards/sesion.guard';
import { PERMISOS } from '../../core/constants/permisos.constants';
import { SESION } from '../../core/constants/sesion.constants';

export default [
  {
    path: '',
    component: VentasPage,
    title: FORMATO.marca + ' · ' + NAVEGACION.ventas,
    canActivate: [sesionGuard],
    data: { [SESION.permisoRuta]: PERMISOS.leerVentas },
  },
] satisfies Routes;
