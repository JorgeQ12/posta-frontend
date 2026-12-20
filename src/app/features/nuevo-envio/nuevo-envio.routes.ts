import type { Routes } from '@angular/router';
import { NuevoEnvioPage } from './page/nuevo-envio.page';
import { NAVEGACION } from '../../shared/constants/navegacion.constants';
import { FORMATO } from '../../shared/constants/formato.constants';
import { sesionGuard } from '../../core/guards/sesion.guard';
import { PERMISOS } from '../../core/constants/permisos.constants';
import { SESION } from '../../core/constants/sesion.constants';

export default [
  {
    path: '',
    component: NuevoEnvioPage,
    title: FORMATO.marca + ' · ' + NAVEGACION.nuevoEnvio,
    canActivate: [sesionGuard],
    data: { [SESION.permisoRuta]: PERMISOS.leerTarifas },
  },
] satisfies Routes;
