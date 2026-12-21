import type { NativeFederationResult } from '@angular-architects/native-federation';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { FEDERACION } from './app/core/microfrontends/federacion/tokens/federacion.token';

export function iniciarShell(runtime: NativeFederationResult) {
  return bootstrapApplication(AppComponent, {
    providers: [...appConfig.providers, { provide: FEDERACION, useValue: runtime }],
  });
}
