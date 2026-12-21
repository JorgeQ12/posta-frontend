import { signal } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import type { ContextoShell, ModuloMicrofrontend } from 'posta-mf-contrato';
import { AppComponent } from '../../app.component';
import { appConfig } from '../../app.config';
import { CONTEXTO_SHELL } from './tokens/contexto-shell.token';
import { ACCESO } from './tokens/acceso.token';

/**
 * Prepara la aplicación de Login. El Shell la activa con la primera actualización.
 * Solo el Shell realiza la petición de ingreso cuando Login está montado.
 */
export const montar: ModuloMicrofrontend['montar'] = async (contenedor, _inicial, servicios) => {
  const { fin } = servicios;
  fin?.throwIfAborted();
  if (typeof servicios.acceso?.ingresar !== 'function') {
    throw new Error('Login requiere la capacidad de ingreso del Shell.');
  }
  const contexto = signal<ContextoShell | null>(null);
  const raiz = contenedor.ownerDocument.createElement('mf-login');
  const aplicacion = await createApplication({
    providers: [
      ...appConfig.providers,
      { provide: CONTEXTO_SHELL, useValue: contexto.asReadonly() },
      { provide: ACCESO, useValue: servicios.acceso },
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
