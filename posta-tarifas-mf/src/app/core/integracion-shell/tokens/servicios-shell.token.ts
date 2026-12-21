import { InjectionToken } from '@angular/core';
import type { ServiciosShell } from 'posta-mf-contrato';

/** Capacidades de la visita actual. La ejecución independiente usa el proxy de la aplicación. */
export const SERVICIOS_SHELL = new InjectionToken<ServiciosShell>('Servicios de Tarifas');
