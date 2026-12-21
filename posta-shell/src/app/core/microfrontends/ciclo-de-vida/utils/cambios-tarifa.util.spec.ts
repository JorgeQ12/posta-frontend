import { afterEach, describe, expect, it, vi } from 'vitest';
import { cambiosTarifa } from './cambios-tarifa.util';

describe('cambiosTarifa', () => {
  it('mantiene la operación local cuando el navegador deniega el canal', () => {
    vi.stubGlobal(
      'BroadcastChannel',
      class {
        constructor() {
          throw new DOMException('Canal restringido', 'SecurityError');
        }
      },
    );
    expect(cambiosTarifa(new AbortController().signal, () => true, true)).toBeUndefined();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('permite trabajar sin canal en navegadores que restringen mensajería', () => {
    vi.stubGlobal('BroadcastChannel', undefined);
    expect(cambiosTarifa(new AbortController().signal, () => true, true)).toBeUndefined();
  });

  it('retira la suscripción y cierra el canal al terminar la visita', () => {
    const canal = Object.assign(new EventTarget(), { close: vi.fn(), postMessage: vi.fn() });
    vi.stubGlobal(
      'BroadcastChannel',
      vi.fn(function () {
        return canal;
      }),
    );
    const visita = new AbortController();
    const lectura = cambiosTarifa(visita.signal, () => true, false)!;
    expect(lectura.publicar).toBeUndefined();
    const recibir = vi.fn();
    const cancelar = lectura.suscribir(recibir);
    canal.dispatchEvent(new MessageEvent('message', { data: 1 }));
    cancelar();
    canal.dispatchEvent(new MessageEvent('message', { data: 2 }));
    expect(recibir).toHaveBeenCalledExactlyOnceWith(1);
    visita.abort();
    expect(canal.close).toHaveBeenCalledOnce();
  });

  it('solo publica desde una visita autorizada y vigente', () => {
    const postMessage = vi.fn();
    vi.stubGlobal(
      'BroadcastChannel',
      vi.fn(function () {
        return { postMessage, close: vi.fn() };
      }),
    );
    const visita = new AbortController();
    const cambios = cambiosTarifa(visita.signal, () => !visita.signal.aborted, true)!;
    cambios.publicar!(1);
    visita.abort();
    cambios.publicar!(2);
    expect(postMessage).toHaveBeenCalledExactlyOnceWith(1);
  });
});
