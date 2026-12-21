import { provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

/** El arranque independiente usa el proxy y carece de las capacidades del Shell. */
export const inicioIndependiente = bootstrapApplication(AppComponent, {
  providers: [...appConfig.providers, provideHttpClient()],
});
