import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';

import { RUTAS } from './config/rutas.config';
import { TIPOS_AVISO } from './core/constants/avisos.constants';
import { AvisosService } from './core/services/avisos.service';
import { SesionService } from './core/services/sesion.service';
import { NavegacionComponent } from './shared/components/navegacion/navegacion.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavegacionComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly tiposAviso = TIPOS_AVISO;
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
