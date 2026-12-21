import { InjectionToken } from '@angular/core';
import type { ServicioAcceso } from 'posta-mf-contrato';

/** El Shell proporciona el ingreso durante el montaje. */
export const ACCESO = new InjectionToken<ServicioAcceso>('Inicio de sesión');
