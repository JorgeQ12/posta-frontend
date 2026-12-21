import { inject, Injectable } from '@angular/core';
import { MODULO_EXPUESTO, type ModuloMicrofrontend } from 'posta-mf-contrato';
import type { DefinicionMf } from '../../models/definicion-mf.model';
import { FEDERACION } from '../tokens/federacion.token';
import { esModuloMf } from '../validators/modulo-mf.validator';

/** Resuelve la entrada pública de cada remoto sin retener aplicaciones montadas. */
@Injectable({ providedIn: 'root' })
export class CargadorRemotoService {
  private readonly federacion = inject(FEDERACION);
  private readonly modulos = new Map<string, Promise<ModuloMicrofrontend>>();

  /** Comparte descargas por identificador y manifiesto. Un fallo admite un nuevo intento. */
  cargar(mf: DefinicionMf) {
    const clave = mf.id + ':' + mf.remoteEntry;
    const pendiente = this.modulos.get(clave);
    if (pendiente) return pendiente;
    const carga = this.importar(mf).catch((error: unknown) => {
      this.modulos.delete(clave);
      throw error;
    });
    this.modulos.set(clave, carga);
    return carga;
  }

  private async importar(mf: DefinicionMf) {
    const remoto = await this.federacion.initRemoteEntry(mf.remoteEntry, { name: mf.id });
    const modulo = await remoto.loadRemoteModule<unknown>(mf.id, MODULO_EXPUESTO);
    if (!esModuloMf(modulo)) throw new Error('La entrada del MF debe exponer montar.');
    return modulo;
  }
}
