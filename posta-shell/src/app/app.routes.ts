import type { Routes } from '@angular/router';
import { RUTAS } from './core/config/rutas.config';
import { sesionGuard } from './core/autenticacion/guards/sesion.guard';
import { LOGIN, PROTEGIDOS } from './core/microfrontends/catalogo/config/catalogo-mf.config';
import { salidaMfGuard } from './core/microfrontends/catalogo/guards/salida-mf.guard';

/** El catálogo fija ruta y definición. Solo la ruta de ingreso queda fuera del guard. */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: RUTAS.nuevoEnvio },
  {
    path: LOGIN.rutaBase.slice(1),
    title: 'Posta · ' + LOGIN.titulo,
    loadComponent: () =>
      import('./features/acceso/pages/acceso-page/acceso-page.component').then(
        (m) => m.AccesoPageComponent,
      ),
  },
  {
    path: '',
    canActivateChild: [sesionGuard],
    loadComponent: () =>
      import('./layout/shell-layout/shell-layout.component').then((m) => m.ShellLayoutComponent),
    children: PROTEGIDOS.map((mf) => ({
      path: mf.rutaBase.slice(1),
      title: 'Posta · ' + mf.titulo,
      data: { mf },
      canDeactivate: [salidaMfGuard],
      loadComponent: () =>
        import('./features/microfrontend/pages/microfrontend-page/microfrontend-page.component').then(
          (m) => m.MicrofrontendPageComponent,
        ),
    })),
  },
  { path: '**', redirectTo: RUTAS.nuevoEnvio },
];
