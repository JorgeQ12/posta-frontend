import { TestBed } from '@angular/core/testing';
import { MODULO_EXPUESTO } from 'posta-mf-contrato';
import { describe, expect, it, vi } from 'vitest';
import { LOGIN } from '../../catalogo/config/catalogo-mf.config';
import { FEDERACION } from '../tokens/federacion.token';
import { CargadorRemotoService } from './cargador-remoto.service';

function preparar() {
  const modulo = { montar: vi.fn() };
  const loadRemoteModule = vi.fn().mockResolvedValue(modulo);
  const initRemoteEntry = vi.fn().mockResolvedValue({ loadRemoteModule });
  TestBed.configureTestingModule({
    providers: [{ provide: FEDERACION, useValue: { initRemoteEntry } }],
  });
  return {
    cargador: TestBed.inject(CargadorRemotoService),
    modulo,
    initRemoteEntry,
    loadRemoteModule,
  };
}

describe('CargadorRemotoService', () => {
  it('comparte la descarga del mismo manifiesto sin montar la aplicación', async () => {
    const { cargador, modulo, initRemoteEntry, loadRemoteModule } = preparar();
    const carga = cargador.cargar(LOGIN);
    expect(cargador.cargar(LOGIN)).toBe(carga);
    expect(await carga).toBe(modulo);
    expect(initRemoteEntry).toHaveBeenCalledExactlyOnceWith(LOGIN.remoteEntry, { name: LOGIN.id });
    expect(loadRemoteModule).toHaveBeenCalledExactlyOnceWith(LOGIN.id, MODULO_EXPUESTO);
    expect(modulo.montar).not.toHaveBeenCalled();
    await cargador.cargar({ ...LOGIN, remoteEntry: LOGIN.remoteEntry + '?v=2' });
    expect(initRemoteEntry).toHaveBeenCalledTimes(2);
  });

  it('elimina del caché una entrada incompatible para permitir el reintento', async () => {
    const { cargador, modulo, loadRemoteModule } = preparar();
    loadRemoteModule.mockResolvedValueOnce({});
    await expect(cargador.cargar(LOGIN)).rejects.toThrow('exponer montar');
    expect(await cargador.cargar(LOGIN)).toBe(modulo);
  });
});
