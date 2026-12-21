import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, EMPTY, finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SERVICIOS_SHELL } from '../integracion-shell/tokens/servicios-shell.token';

/** Libera el indicador incluso ante cancelación y deja que Tarifas gestione cada rechazo. */
export const tarifasInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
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
          const aviso = solicitud.method === 'GET' ? 'local' : 'global';
          informarErrorHttp?.(error.status, aviso);
        }
      },
    }),
    finalize(() => finalizar?.()),
  );
};
