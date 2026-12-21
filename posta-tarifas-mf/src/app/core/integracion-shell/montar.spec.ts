import type { ContextoShell } from 'posta-mf-contrato';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TarifasService } from '../../features/tarifas/services/tarifas.service';
import { montar } from './montar';

describe('montar Tarifas', () => {
  const contexto: ContextoShell = {
    mf: { id: 'posta-tarifas-mf' },
    rutaBase: '/tarifas',
    rutaActual: '/tarifas',
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('rechaza una visita revocada antes de crear la raíz', async () => {
    const contenedor = document.createElement('div');
    const fin = AbortSignal.abort();
    await expect(montar(contenedor, contexto, { fin })).rejects.toBe(fin.reason);
    expect(contenedor.childElementCount).toBe(0);
  });

  it('al abortar retira solo los recursos de esta visita e impide reactivarla', async () => {
    const recargar = vi.spyOn(TarifasService.prototype, 'recargar').mockImplementation(() => {});
    const contenedor = document.createElement('div');
    const vecino = document.createElement('div');
    contenedor.append(vecino);
    const visita = new AbortController();
    const retirar = vi.fn();
    const montaje = await montar(contenedor, contexto, {
      fin: visita.signal,
      cambiosTarifa: { suscribir: () => retirar },
    });
    try {
      expect(contenedor.querySelector('mf-tarifas')).not.toBeNull();
      expect(recargar).not.toHaveBeenCalled();

      montaje.actualizar(contexto);
      await vi.waitFor(() => expect(recargar).toHaveBeenCalledOnce());
      expect(contenedor.querySelector('app-tarifas-page')).not.toBeNull();

      visita.abort();
      montaje.actualizar(contexto);
      expect(Array.from(contenedor.children)).toEqual([vecino]);
    } finally {
      await montaje.desmontar();
    }
    expect(retirar).toHaveBeenCalledOnce();
  });
});
