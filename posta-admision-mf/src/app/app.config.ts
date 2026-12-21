import { registerLocaleData } from '@angular/common';
import esCO from '@angular/common/locales/es-CO';
import {
  APP_ID,
  type ApplicationConfig,
  LOCALE_ID,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideLucideConfig } from '@lucide/angular';
import { ICONOS } from './shared/config/iconos.config';
import { FORMATO } from './shared/constants/formato.constants';

registerLocaleData(esCO);

/** Configuración común a las dos entradas de Admisión, con identificadores por instancia. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideLucideConfig(ICONOS.base),
    { provide: LOCALE_ID, useValue: FORMATO.idioma },
    {
      provide: APP_ID,
      useFactory: () => `posta-admision-${crypto.randomUUID()}`,
    },
  ],
};
