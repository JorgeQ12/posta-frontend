import { RUTAS } from './config/rutas.config';
import { NAVEGACION } from './shared/constants/navegacion.constants';
import { Component, inject } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { AvisosService } from './core/services/avisos.service';
import { SesionService } from './core/services/sesion.service';
import { NavegacionComponent } from './shared/components/navegacion/navegacion.component';

import { filter, map } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavegacionComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly textos = NAVEGACION;
  protected readonly sesiones = inject(SesionService);
  protected readonly avisos = inject(AvisosService);
  protected readonly ingreso = toSignal(
    inject(Router).events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map((evento) => evento.urlAfterRedirects.startsWith(RUTAS.ingreso)),
    ),
    { initialValue: true },
  );
}
