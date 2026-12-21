import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { signal } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import type { ContextoShell, ModuloMicrofrontend } from 'posta-mf-contrato';
import { AppComponent } from '../../app.component';
import { appConfig } from '../../app.config';
import { tarifasInterceptor } from '../interceptors/tarifas.interceptor';
import { CONTEXTO_SHELL } from './tokens/contexto-shell.token';
import { SERVICIOS_SHELL } from './tokens/servicios-shell.token';

/**
 * Prepara la aplicación de Tarifas. El Shell la activa con la primera actualización.
 * Una actualización conserva la versión y los cambios pendientes del formulario.
 */
export const montar: ModuloMicrofrontend['montar'] = async (contenedor, _inicial, servicios) => {
  const { fin } = servicios;
  fin?.throwIfAborted();

  const contexto = signal<ContextoShell | null>(null);
  const raiz = contenedor.ownerDocument.createElement('mf-tarifas');
  const aplicacion = await createApplication({
    providers: [
      ...appConfig.providers,
      provideHttpClient(withInterceptors([tarifasInterceptor])),
      { provide: CONTEXTO_SHELL, useValue: contexto.asReadonly() },
      { provide: SERVICIOS_SHELL, useValue: servicios },
    ],
  });

  let cerrado = false;
  function desmontar() {
    if (cerrado) return;
    cerrado = true;
    fin?.removeEventListener('abort', desmontar);
    try {
      if (!aplicacion.destroyed) aplicacion.destroy();
    } finally {
      raiz.remove();
    }
  }

  try {
    fin?.throwIfAborted();
    contenedor.append(raiz);
    aplicacion.bootstrap(AppComponent, raiz);
    fin?.throwIfAborted();
    fin?.addEventListener('abort', desmontar, { once: true });
    return {
      actualizar(nuevo: ContextoShell): undefined {
        if (!cerrado && !fin?.aborted) contexto.set(nuevo);
      },
      desmontar,
    };
  } catch (error) {
    desmontar();
    throw error;
  }
};
