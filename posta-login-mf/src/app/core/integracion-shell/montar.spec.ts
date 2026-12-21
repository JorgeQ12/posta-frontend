import { describe, expect, it, vi } from 'vitest';
import { montar } from './montar';

const contexto = { mf: { id: 'posta-login-mf' }, rutaBase: '/ingreso', rutaActual: '/ingreso' };

describe('montar Login', () => {
  it('exige el servicio de ingreso antes de crear la aplicación', async () => {
    const raiz = document.createElement('div');
    await expect(montar(raiz, contexto, {})).rejects.toThrow('capacidad de ingreso');
    expect(raiz.childElementCount).toBe(0);
  });

  it('respeta la cancelación previa al montaje', async () => {
    const fin = AbortSignal.abort();
    const raiz = document.createElement('div');
    await expect(montar(raiz, contexto, { fin })).rejects.toBe(fin.reason);
    expect(raiz.childElementCount).toBe(0);
  });

  it('retira únicamente su propia raíz y tolera un segundo desmontaje', async () => {
    const contenedor = document.createElement('div');
    const anterior = document.createElement('div');
    contenedor.append(anterior);
    const visita = new AbortController();
    const montaje = await montar(contenedor, contexto, {
      fin: visita.signal,
      acceso: { ingresar: vi.fn() },
    });
    try {
      expect(contenedor.querySelector('mf-login')).not.toBeNull();
      montaje.actualizar(contexto);
    } finally {
      visita.abort();
      await montaje.desmontar();
    }
    expect([...contenedor.children]).toEqual([anterior]);
  });
});
