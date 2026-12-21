import { inject } from '@angular/core';
import { type CanActivateChildFn, Router } from '@angular/router';
import { RUTAS } from '../../config/rutas.config';
import { SesionService } from '../services/sesion.service';

/** Recupera la cuenta antes de abrir una ruta protegida. */
export const sesionGuard: CanActivateChildFn = async () => {
  const router = inject(Router);
  const sesiones = inject(SesionService);
  return (await sesiones.recuperar()) || router.parseUrl(RUTAS.ingreso);
};
