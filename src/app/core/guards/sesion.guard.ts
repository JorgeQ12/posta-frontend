import { RUTAS } from '../../config/rutas.config';
import { SESION } from '../constants/sesion.constants';
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { SesionService } from '../services/sesion.service';

/** Comprueba la sesión y el permiso exigido antes de activar la página. */
export const sesionGuard: CanActivateFn = (ruta) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  return sesion.recuperar().pipe(
    map(() => {
      const permiso = ruta.data[SESION.permisoRuta];
      if (!permiso || sesion.tienePermiso(permiso)) return true;
      return router.parseUrl(RUTAS.ingreso);
    }),
    catchError(() => {
      sesion.descartar();
      return of(router.parseUrl(RUTAS.ingreso));
    }),
  );
};
