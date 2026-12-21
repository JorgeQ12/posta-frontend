import {
  type HttpErrorResponse,
  type HttpInterceptorFn,
  HttpStatusCode,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { PARAMETRO_SESION_EXPIRADA, RUTAS } from '../../config/rutas.config';
import { ENDPOINTS_SESION } from '../config/sesion.endpoints';
import { SesionService } from '../services/sesion.service';

const metodoCierre = 'DELETE';

/** Retira la sesión si una solicitud protegida de ese mismo usuario recibe un 401. */
export const sesionInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  // El guard resuelve la recuperación inicial y el formulario maneja credenciales incorrectas.
  if (
    !solicitud.url.startsWith(environment.apiUrl + '/') ||
    (solicitud.url === ENDPOINTS_SESION.sesion && solicitud.method !== metodoCierre)
  ) {
    return siguiente(solicitud);
  }

  const sesiones = inject(SesionService);
  const router = inject(Router);
  const activa = sesiones.sesion();
  return siguiente(solicitud).pipe(
    tap({
      error: (error: HttpErrorResponse) => {
        if (
          error.status === HttpStatusCode.Unauthorized &&
          activa &&
          activa === sesiones.sesion()
        ) {
          sesiones.descartar();
          void router.navigate([RUTAS.ingreso], {
            replaceUrl: true,
            queryParams: { [PARAMETRO_SESION_EXPIRADA]: 1 },
          });
        }
      },
    }),
  );
};
