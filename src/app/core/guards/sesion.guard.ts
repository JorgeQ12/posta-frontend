import { inject } from '@angular/core';
import { CanActivateChildFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { RUTAS } from '../../config/rutas.config';
import { SesionService } from '../services/sesion.service';

/** Permite navegar con una sesión vigente y vuelve a Ingreso si no se puede recuperar. */
export const sesionGuard: CanActivateChildFn = () => {
  const sesiones = inject(SesionService);
  const router = inject(Router);

  return sesiones.recuperar().pipe(
    map(() => true),
    catchError(() => {
      sesiones.descartar();
      return of(router.parseUrl(RUTAS.ingreso));
    }),
  );
};
