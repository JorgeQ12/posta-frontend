import { registerLocaleData } from '@angular/common';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import esCO from '@angular/common/locales/es-CO';
import { type ApplicationConfig, LOCALE_ID } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideLucideConfig } from '@lucide/angular';
import { routes } from './app.routes';
import { ICONOS } from './shared/config/iconos.config';
import { respuestaInterceptor } from './core/interceptors/respuesta.interceptor';

registerLocaleData(esCO);

/** Solo los datos de ruta del catálogo pueden seleccionar el remoto. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withComponentInputBinding({ queryParams: false })),
    provideHttpClient(withInterceptors([respuestaInterceptor])),
    provideLucideConfig(ICONOS.base),
    { provide: LOCALE_ID, useValue: 'es-CO' },
  ],
};
