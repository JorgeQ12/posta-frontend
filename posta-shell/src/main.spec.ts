import { expect, it, vi } from 'vitest';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';
import { FEDERACION } from './app/core/microfrontends/federacion/tokens/federacion.token';

const { runtime, iniciar, arrancar } = vi.hoisted(() => {
  const runtime = { initRemoteEntry: vi.fn() };
  return {
    runtime,
    iniciar: vi.fn().mockResolvedValue(runtime),
    arrancar: vi.fn().mockRejectedValue(new Error('Arranque interrumpido')),
  };
});
vi.mock('@angular-architects/native-federation', () => ({ initFederation: iniciar }));
vi.mock('@angular/platform-browser', async (original) => ({
  ...(await original<typeof import('@angular/platform-browser')>()),
  bootstrapApplication: arrancar,
}));

it('mantiene el indicador durante el arranque y ofrece recargar si Angular falla', async () => {
  const raiz = document.createElement('div');
  raiz.innerHTML =
    '<dialog id="carga"></dialog><div id="fallo-arranque" hidden><button></button></div>';
  const carga = raiz.querySelector('dialog')!;
  const mostrar = vi.fn();
  const cerrar = vi.fn();
  Object.assign(carga, { showModal: mostrar, close: cerrar });
  document.body.append(raiz);
  try {
    await import('./main');
    const cancelar = new Event('cancel', { cancelable: true });
    carga.dispatchEvent(cancelar);
    expect(cancelar.defaultPrevented).toBe(true);
    const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true });
    const recibir = vi.fn();
    raiz.addEventListener('keydown', recibir);
    carga.dispatchEvent(escape);
    expect(recibir).not.toHaveBeenCalled();
    expect(mostrar).toHaveBeenCalledBefore(iniciar);
    await vi.dynamicImportSettled();
    expect(cerrar).toHaveBeenCalledOnce();
    expect(arrancar).toHaveBeenCalledWith(AppComponent, {
      providers: [...appConfig.providers, { provide: FEDERACION, useValue: runtime }],
    });
    expect(raiz.querySelector<HTMLElement>('#fallo-arranque')?.hidden).toBe(false);
    expect(raiz.querySelector('button')?.onclick).toBeTypeOf('function');
  } finally {
    raiz.remove();
  }
});
