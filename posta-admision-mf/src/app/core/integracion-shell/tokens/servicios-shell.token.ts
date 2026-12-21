import { InjectionToken } from '@angular/core';
import type { ServiciosShell } from 'posta-mf-contrato';

/** Capacidades de la visita, disponibles únicamente en el montaje federado. */
export const SERVICIOS_SHELL = new InjectionToken<ServiciosShell>('Servicios de Admisión');
