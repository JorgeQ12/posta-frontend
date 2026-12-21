import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

/** El navegador usa el proxy de Ventas cuando se abre la aplicación de forma independiente. */
export const inicioIndependiente = bootstrapApplication(AppComponent, {
  providers: [...appConfig.providers, provideHttpClient()],
});
