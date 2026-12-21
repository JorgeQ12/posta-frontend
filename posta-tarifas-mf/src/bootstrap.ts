import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

/** Arranque local con la API del proxy y sin servicios del portal. */
export const inicioIndependiente = bootstrapApplication(AppComponent, {
  providers: [...appConfig.providers, provideHttpClient()],
});
