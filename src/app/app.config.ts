import { FORMATO } from './shared/constants/formato.constants';
import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import esCO from '@angular/common/locales/es-CO';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { routes } from './app.routes';
import { erroresInterceptor } from './core/interceptors/errores.interceptor';
import { sesionInterceptor } from './core/interceptors/sesion.interceptor';

registerLocaleData(esCO);
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideHttpClient(withInterceptors([sesionInterceptor, erroresInterceptor])),
    { provide: LOCALE_ID, useValue: FORMATO.idioma },
  ],
};
