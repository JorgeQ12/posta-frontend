import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, EMPTY, finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SERVICIOS_SHELL } from '../integracion-shell/tokens/servicios-shell.token';
import { EN_SEGUNDO_PLANO } from './tokens/segundo-plano.token';

/** Notifica solo errores de la API de Posta y libera la carga del Shell incluso al cancelar. */
export const admisionInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  if (!peticion.url.startsWith(`${environment.apiUrl}/`)) {
    return siguiente(peticion);
  }

  const { carga, fin, informarErrorHttp } = inject(SERVICIOS_SHELL);
  if (fin?.aborted) return EMPTY;

  const silenciosa = peticion.context.get(EN_SEGUNDO_PLANO);
  const finalizar = silenciosa ? undefined : carga?.iniciar();
  return defer(() => siguiente(peticion)).pipe(
    tap({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse && !fin?.aborted) {
          const aviso = silenciosa || peticion.method === 'GET' ? 'local' : 'global';
          informarErrorHttp?.(error.status, aviso);
        }
      },
    }),
    finalize(() => finalizar?.()),
  );
};
