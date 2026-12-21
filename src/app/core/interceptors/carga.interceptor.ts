import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, finalize } from 'rxjs';
import { EN_SEGUNDO_PLANO } from '../config/http.config';
import { CargaService } from '../services/carga.service';

/** Vincula el indicador de carga a la suscripción real, incluso cuando se cancela una búsqueda. */
export const cargaInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  if (solicitud.context.get(EN_SEGUNDO_PLANO)) return siguiente(solicitud);
  const carga = inject(CargaService);
  return defer(() => {
    carga.iniciar();
    return siguiente(solicitud);
  }).pipe(finalize(() => carga.finalizar()));
};
