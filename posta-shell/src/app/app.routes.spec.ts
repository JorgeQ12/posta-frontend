import { describe, expect, it } from 'vitest';
import { AccesoPageComponent } from './features/acceso/pages/acceso-page/acceso-page.component';
import { MicrofrontendPageComponent } from './features/microfrontend/pages/microfrontend-page/microfrontend-page.component';
import { ShellLayoutComponent } from './layout/shell-layout/shell-layout.component';
import { routes } from './app.routes';
import { sesionGuard } from './core/autenticacion/guards/sesion.guard';
import { RUTAS } from './core/config/rutas.config';
import { LOGIN, PROTEGIDOS } from './core/microfrontends/catalogo/config/catalogo-mf.config';
import { salidaMfGuard } from './core/microfrontends/catalogo/guards/salida-mf.guard';

describe('Rutas de Posta', () => {
  it('resuelve las páginas diferidas del catálogo y agrupa los MF privados en una misma vista', async () => {
    const publica = routes.find((ruta) => ruta.path === LOGIN.rutaBase.slice(1))!;
    const privada = routes.find((ruta) => ruta.children)!;
    const acceso = await publica.loadComponent!();
    const marco = await privada.loadComponent!();
    expect(acceso).toBe(AccesoPageComponent);
    expect(marco).toBe(ShellLayoutComponent);
    for (const ruta of privada.children!) {
      const componente = await ruta.loadComponent!();
      expect(componente).toBe(MicrofrontendPageComponent);
    }
  });

  it('mantiene Login fuera del área protegida y redirige al inicio de la operación', () => {
    const ingreso = routes.find((ruta) => ruta.path === LOGIN.rutaBase.slice(1));
    expect(ingreso?.loadComponent).toBeTypeOf('function');
    expect(ingreso?.canActivate).toBeUndefined();
    expect(routes.find((ruta) => ruta.pathMatch === 'full')?.redirectTo).toBe(RUTAS.nuevoEnvio);
    expect(routes.find((ruta) => ruta.path === '**')?.redirectTo).toBe(RUTAS.nuevoEnvio);
  });

  it('protege la entrada y la salida de cada ruta de negocio', () => {
    const portal = routes.find((ruta) => ruta.children);
    expect(portal?.canActivateChild).toContain(sesionGuard);
    expect(portal?.children).toHaveLength(PROTEGIDOS.length);
    for (const mf of PROTEGIDOS) {
      const pagina = portal?.children?.find((ruta) => ruta.path === mf.rutaBase.slice(1));
      expect(pagina?.data?.['mf']).toBe(mf);
      expect(pagina?.canDeactivate).toContain(salidaMfGuard);
    }
  });
});
