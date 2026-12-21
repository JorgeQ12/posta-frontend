import { registerLocaleData } from '@angular/common';
import esCO from '@angular/common/locales/es-CO';
import {
  APP_ID,
  LOCALE_ID,
  provideZonelessChangeDetection,
  type ApplicationConfig,
} from '@angular/core';
import { provideLucideConfig } from '@lucide/angular';
import { ICONOS } from './shared/config/iconos.config';
import { FORMATO } from './shared/constants/formato.constants';

registerLocaleData(esCO);

/** Configuración común de presentación de cada aplicación de Tarifas. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideLucideConfig(ICONOS.base),
    { provide: APP_ID, useFactory: () => `posta-tarifas-${crypto.randomUUID()}` },
    { provide: LOCALE_ID, useValue: FORMATO.idioma },
  ],
};
