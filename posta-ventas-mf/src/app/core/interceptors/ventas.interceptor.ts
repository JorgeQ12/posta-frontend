import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, EMPTY, finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SERVICIOS_SHELL } from '../integracion-shell/tokens/servicios-shell.token';

/**
 * Las consultas de Ventas son interactivas. Cada suscripción libera su indicador al finalizar
 * o al ser reemplazada. Los errores HTTP siguen disponibles para la recuperación en la página.
 */
export const ventasInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  if (!solicitud.url.startsWith(`${environment.apiUrl}/`)) {
    return siguiente(solicitud);
  }

  const { carga, fin, informarErrorHttp } = inject(SERVICIOS_SHELL);
  if (fin?.aborted) return EMPTY;

  const finalizar = carga?.iniciar();
  return defer(() => siguiente(solicitud)).pipe(
    tap({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && !fin?.aborted) {
          informarErrorHttp?.(error.status, 'local');
        }
      },
    }),
    finalize(() => finalizar?.()),
  );
};
