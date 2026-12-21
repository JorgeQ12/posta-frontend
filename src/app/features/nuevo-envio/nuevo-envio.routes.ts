import { inject } from '@angular/core';
import type { Routes } from '@angular/router';
import { SesionService } from '../../core/services/sesion.service';
import { NuevoEnvioPage } from './page/nuevo-envio.page';

export default [
  {
    path: '',
    component: NuevoEnvioPage,
    // Conserva la respuesta de Admisión si el operador pulsa Atrás mientras se genera la guía.
    canDeactivate: [
      (pagina: NuevoEnvioPage) => !pagina.guardando() || !inject(SesionService).sesion(),
    ],
    title: 'Posta · Nuevo envío',
  },
] satisfies Routes;
