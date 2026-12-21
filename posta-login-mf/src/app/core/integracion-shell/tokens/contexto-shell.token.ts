import { InjectionToken, type Signal } from '@angular/core';
import type { ContextoShell } from 'posta-mf-contrato';

/** La página queda en espera hasta que el Shell entrega la primera ruta. */
export const CONTEXTO_SHELL = new InjectionToken<Signal<ContextoShell | null>>('Contexto de Login');
