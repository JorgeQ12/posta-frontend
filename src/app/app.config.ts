import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import esCO from '@angular/common/locales/es-CO';
import { type ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideLucideConfig } from '@lucide/angular';

import { routes } from './app.routes';
import { cargaInterceptor } from './core/interceptors/carga.interceptor';
import { erroresInterceptor } from './core/interceptors/errores.interceptor';
import { sesionInterceptor } from './core/interceptors/sesion.interceptor';
import { ICONOS } from './shared/config/iconos.config';
import { FORMATO } from './shared/constants/formato.constants';

registerLocaleData(esCO);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideLucideConfig(ICONOS.base),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    provideHttpClient(withInterceptors([cargaInterceptor, sesionInterceptor, erroresInterceptor])),
    { provide: LOCALE_ID, useValue: FORMATO.idioma },
  ],
};
