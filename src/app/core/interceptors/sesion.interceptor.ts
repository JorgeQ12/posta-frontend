import { environment } from '../../../environments/environment';
import { ENDPOINTS_SESION } from '../config/sesion.endpoints';
import { SESION } from '../constants/sesion.constants';
import { RUTAS } from '../../config/rutas.config';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { SesionService } from '../services/sesion.service';

/** Retira la sesión si una solicitud protegida de ese mismo usuario recibe un 401. */
export const sesionInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  // El guard resuelve la recuperación inicial y el formulario maneja credenciales incorrectas.
  if (
    !solicitud.url.startsWith(environment.apiUrl + '/') ||
    (solicitud.url === ENDPOINTS_SESION.sesion && solicitud.method !== SESION.metodos.cerrar)
  ) {
    return siguiente(solicitud);
  }

  const sesiones = inject(SesionService);
  const router = inject(Router);
  const activa = sesiones.sesion();
  return siguiente(solicitud).pipe(
    tap({
      error: (error: HttpErrorResponse) => {
        if (error.status === 401 && activa && activa === sesiones.sesion()) {
          sesiones.descartar();
          void router.navigate([RUTAS.ingreso], {
            replaceUrl: true,
            queryParams: { [SESION.parametroExpirada]: 1 },
          });
        }
      },
    }),
  );
};
