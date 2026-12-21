import {
  type HttpErrorResponse,
  type HttpInterceptorFn,
  HttpStatusCode,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { ErrorModal } from '../../shared/components/modal/enums/error-modal.enum';
import { ModalService } from '../../shared/components/modal/services/modal.service';
import { EN_SEGUNDO_PLANO } from '../config/http.config';

/** Informa de un fallo de conexión o del servidor y deja las validaciones a cada formulario. */
export const erroresInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  if (solicitud.context.get(EN_SEGUNDO_PLANO)) return siguiente(solicitud);
  const modales = inject(ModalService);
  return siguiente(solicitud).pipe(
    tap({
      error: (error: HttpErrorResponse) => {
        if (error.status === 0) modales.abrir(ErrorModal.Conexion);
        else if (error.status >= HttpStatusCode.InternalServerError)
          modales.abrir(ErrorModal.Servicio);
      },
    }),
  );
};
