import { InjectionToken, type Signal } from '@angular/core';
import type { ContextoShell } from 'posta-mf-contrato';

/** La raíz espera la primera actualización antes de construir la página de Admisión. */
export const CONTEXTO_SHELL = new InjectionToken<Signal<ContextoShell | null>>(
  'Contexto de Admisión',
);
