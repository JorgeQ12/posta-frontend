import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

/** El inicio independiente muestra el formulario sin acceso a la sesión. */
export const inicioIndependiente = bootstrapApplication(AppComponent, appConfig);
