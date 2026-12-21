import { APP_ID, type ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideLucideConfig } from '@lucide/angular';

/** Configuración visual de Login. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    { provide: APP_ID, useFactory: () => `posta-login-${crypto.randomUUID()}` },
    provideLucideConfig({ size: 16, strokeWidth: 2 }),
  ],
};
