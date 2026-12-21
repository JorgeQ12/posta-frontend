import { inject } from '@angular/core';
import type { CanDeactivateFn } from '@angular/router';
import { SesionService } from '../../../autenticacion/services/sesion.service';

/** Al perder la sesión prevalece la salida sobre cualquier bloqueo de negocio. */
export const salidaMfGuard: CanDeactivateFn<{ puedeSalir(): boolean }> = (pagina) =>
  !inject(SesionService).sesion() || pagina.puedeSalir();
