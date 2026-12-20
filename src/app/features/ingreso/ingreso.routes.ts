import type { Routes } from '@angular/router';
import { IngresoPage } from './page/ingreso.page';
import { NAVEGACION } from '../../shared/constants/navegacion.constants';
import { FORMATO } from '../../shared/constants/formato.constants';

export default [
  {
    path: '',
    component: IngresoPage,
    title: FORMATO.marca + ' · ' + NAVEGACION.ingreso,
  },
] satisfies Routes;
