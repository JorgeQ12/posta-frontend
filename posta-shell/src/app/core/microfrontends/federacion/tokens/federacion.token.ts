import type { NativeFederationResult } from '@angular-architects/native-federation';
import { InjectionToken } from '@angular/core';

/** Runtime ya inicializado en main.ts, compartido por las descargas del portal. */
export const FEDERACION = new InjectionToken<Pick<NativeFederationResult, 'initRemoteEntry'>>(
  'Native Federation',
);
