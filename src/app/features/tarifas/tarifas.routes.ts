import type { Routes } from '@angular/router';
import { TarifasPage } from './page/tarifas.page';
import { NAVEGACION } from '../../shared/constants/navegacion.constants';
import { FORMATO } from '../../shared/constants/formato.constants';
import { sesionGuard } from '../../core/guards/sesion.guard';
import { PERMISOS } from '../../core/constants/permisos.constants';
import { SESION } from '../../core/constants/sesion.constants';

export default [
  {
    path: '',
    component: TarifasPage,
    title: FORMATO.marca + ' · ' + NAVEGACION.tarifas,
    canActivate: [sesionGuard],
    data: { [SESION.permisoRuta]: PERMISOS.leerTarifas },
  },
] satisfies Routes;
