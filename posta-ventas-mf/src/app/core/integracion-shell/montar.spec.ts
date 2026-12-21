import { HttpClient } from '@angular/common/http';
import type { ContextoShell } from 'posta-mf-contrato';
import { of } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { montar } from './montar';

describe('Montaje de Ventas', () => {
  const contexto: ContextoShell = {
    mf: { id: 'posta-ventas-mf' },
    rutaBase: '/ventas',
    rutaActual: '/ventas',
  };
  let contenedor: HTMLElement;
  let visita: AbortController;

  beforeEach(() => {
    visita = new AbortController();
    contenedor = document.createElement('section');
    document.body.append(contenedor);
  });

  afterEach(() => {
    visita.abort();
    contenedor.remove();
    vi.restoreAllMocks();
  });

  it('activa el historial en la primera actualización y conserva la página en las demás', async () => {
    const consultar = vi
      .spyOn(HttpClient.prototype, 'get')
      .mockReturnValue(of({ pagina: 1, tamano: 6, totalRegistros: 0, ventas: [] }));
    const montaje = await montar(contenedor, contexto, { fin: visita.signal });
    expect(contenedor.querySelector('mf-ventas')).not.toBeNull();
    expect(contenedor.querySelector('ventas-page')).toBeNull();
    expect(consultar).not.toHaveBeenCalled();

    montaje.actualizar(contexto);
    await vi.waitFor(() => expect(contenedor.querySelector('ventas-estado-vacio')).not.toBeNull());
    const pagina = contenedor.querySelector('ventas-page');
    montaje.actualizar({ ...contexto, rutaActual: '/ventas?origen=menu' });
    await new Promise(requestAnimationFrame);
    expect(contenedor.querySelector('ventas-page')).toBe(pagina);
    expect(consultar).toHaveBeenCalledOnce();
  });

  it('al abortar solo retira su propia raíz y tolera desmontajes posteriores', async () => {
    const vecino = document.createElement('aside');
    contenedor.append(vecino);
    const montaje = await montar(contenedor, contexto, { fin: visita.signal });
    visita.abort();
    montaje.actualizar(contexto);
    await montaje.desmontar();
    await montaje.desmontar();
    expect([...contenedor.children]).toEqual([vecino]);
  });

  it('rechaza una visita cancelada antes de crear la aplicación', async () => {
    visita.abort();
    await expect(montar(contenedor, contexto, { fin: visita.signal })).rejects.toMatchObject({
      name: 'AbortError',
    });
    expect(contenedor.childElementCount).toBe(0);
  });
});
