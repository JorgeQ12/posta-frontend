import type { ContextoShell } from 'posta-mf-contrato';
import { describe, expect, it } from 'vitest';
import { montar } from './montar';

const contexto: ContextoShell = {
  mf: { id: 'posta-admision-mf' },
  rutaBase: '/nuevo-envio',
  rutaActual: '/nuevo-envio',
};

describe('Montaje de Admisión', () => {
  it('rechaza la visita revocada antes de crear una raíz', async () => {
    const nodo = document.createElement('div');
    const fin = AbortSignal.abort();
    await expect(montar(nodo, contexto, { fin })).rejects.toBe(fin.reason);
    expect(nodo.childElementCount).toBe(0);
  });

  it('espera la activación y retira solo la raíz que corresponde a cada visita', async () => {
    const nodo = document.createElement('div');
    const cierre = new AbortController();
    const primera = await montar(nodo, contexto, { fin: cierre.signal });
    const segunda = await montar(nodo, contexto, {});
    try {
      const raizSegunda = nodo.lastElementChild;
      expect(nodo.querySelectorAll('mf-admision')).toHaveLength(2);
      expect(nodo.querySelector('app-nuevo-envio')).toBeNull();
      cierre.abort();
      primera.actualizar(contexto);
      expect(primera.puedeSalir?.()).toBe(true);
      expect(nodo.childElementCount).toBe(1);
      expect(nodo.firstElementChild).toBe(raizSegunda);
    } finally {
      await primera.desmontar();
      await segunda.desmontar();
    }
    expect(nodo.childElementCount).toBe(0);
  });
});
