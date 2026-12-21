import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TipoModal } from 'posta-mf-contrato';
import { defer, finalize, tap } from 'rxjs';
import { CargaService } from '../carga/services/carga.service';
import { ModalService } from '../modales/services/modal.service';

/** Asocia el indicador de carga a la petición de sesión y centraliza los fallos de red. */
export const respuestaInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const modales = inject(ModalService);
  const terminar = inject(CargaService).iniciar();
  return defer(() => siguiente(peticion)).pipe(
    tap({
      error: (error: unknown) => {
        if (error instanceof HttpErrorResponse) {
          void modales.mostrar({ tipo: TipoModal.Error, estado: error.status });
        }
      },
    }),
    finalize(terminar),
  );
};
