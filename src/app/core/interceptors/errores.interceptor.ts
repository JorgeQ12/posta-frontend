import { ERRORES } from '../constants/sesion.constants';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { AvisosService } from '../services/avisos.service';

/** Muestra un aviso común para fallos de red y del servidor sin ocultar el error original. */
export const erroresInterceptor: HttpInterceptorFn = (solicitud, siguiente) => {
  const avisos = inject(AvisosService);
  return siguiente(solicitud).pipe(
    tap({
      error: (error: HttpErrorResponse) => {
        if (error.status === 0 || error.status >= 500) {
          avisos.mostrar(error.status === 0 ? ERRORES.conexion : ERRORES.servicio);
        }
      },
    }),
  );
};
