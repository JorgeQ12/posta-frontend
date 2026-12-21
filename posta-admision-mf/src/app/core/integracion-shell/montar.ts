import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { signal } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import type { ContextoShell, ModuloMicrofrontend } from 'posta-mf-contrato';
import { AppComponent } from '../../app.component';
import { appConfig } from '../../app.config';
import { admisionInterceptor } from '../interceptors/admision.interceptor';
import { CONTEXTO_SHELL } from './tokens/contexto-shell.token';
import { SERVICIOS_SHELL } from './tokens/servicios-shell.token';

/**
 * Prepara la aplicación de Admisión. El Shell la activa con la primera actualización.
 * Al salir se entrega el borrador al Shell antes de liberar la raíz.
 */
export const montar: ModuloMicrofrontend['montar'] = async (contenedor, _inicial, servicios) => {
  const { fin } = servicios;
  fin?.throwIfAborted();

  const contexto = signal<ContextoShell | null>(null);
  const raiz = contenedor.ownerDocument.createElement('mf-admision');
  const aplicacion = await createApplication({
    providers: [
      ...appConfig.providers,
      provideHttpClient(withInterceptors([admisionInterceptor])),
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
    const componente = aplicacion.bootstrap(AppComponent, raiz);
    fin?.throwIfAborted();
    fin?.addEventListener('abort', desmontar, { once: true });
    return {
      actualizar(nuevo: ContextoShell): undefined {
        if (!cerrado && !fin?.aborted) contexto.set(nuevo);
      },
      puedeSalir: () => cerrado || componente.instance.puedeSalir(),
      desmontar,
    };
  } catch (error) {
    desmontar();
    throw error;
  }
};
