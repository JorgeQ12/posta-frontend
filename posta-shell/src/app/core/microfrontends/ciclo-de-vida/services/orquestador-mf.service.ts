import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { esMontaje, type ContextoShell } from 'posta-mf-contrato';
import { SesionService } from '../../../autenticacion/services/sesion.service';
import { CargaService } from '../../../carga/services/carga.service';
import { LOGIN } from '../../catalogo/config/catalogo-mf.config';
import { CargadorRemotoService } from '../../federacion/services/cargador-remoto.service';
import type { DefinicionMf } from '../../models/definicion-mf.model';
import { EstadoMf } from '../enums/estado-mf.enum';
import type { VisitaMf } from '../models/visita-mf.model';
import { ServiciosMfService } from './servicios-mf.service';

/** Una instancia por contenedor. Las navegaciones lentas mantienen su propio nodo y cancelación. */
@Injectable()
export class OrquestadorMfService {
  private readonly carga = inject(CargaService);
  private readonly cargador = inject(CargadorRemotoService);
  private readonly servicios = inject(ServiciosMfService);
  private readonly sesiones = inject(SesionService);
  private readonly fase = signal(EstadoMf.Cargando);
  readonly estado = this.fase.asReadonly();
  private actual?: VisitaMf;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.retirar());
  }

  /** Una actualización pendiente sustituye el contexto sin repetir la descarga ni el montaje. */
  abrir(contenedor: HTMLElement, mf: DefinicionMf, rutaActual: string) {
    const contexto: ContextoShell = { mf: { id: mf.id }, rutaBase: mf.rutaBase, rutaActual };
    const previa = this.actual;
    if (
      previa?.mf.id === mf.id &&
      previa.mf.remoteEntry === mf.remoteEntry &&
      this.vigente(previa) &&
      previa.raiz.parentNode === contenedor
    ) {
      if (previa.contexto.rutaActual === rutaActual) return;
      previa.contexto = contexto;
      if (previa.activa) this.actualizar(previa);
      return;
    }
    this.retirar();
    const raiz = contenedor.ownerDocument.createElement('div');
    const visita: VisitaMf = {
      raiz,
      mf,
      contexto,
      fin: new AbortController(),
      sesion: this.sesiones.sesion(),
      activa: false,
      cerrando: false,
    };
    this.actual = visita;
    this.fase.set(EstadoMf.Cargando);
    contenedor.append(raiz);
    void this.montar(visita);
  }

  /** El remoto decide si el usuario puede abandonar su operación actual. */
  puedeSalir() {
    return this.actual?.montaje?.puedeSalir?.() ?? true;
  }

  private vigente(visita: VisitaMf) {
    return (
      this.actual === visita &&
      !visita.fin.signal.aborted &&
      (visita.mf.id === LOGIN.id || (!!visita.sesion && visita.sesion === this.sesiones.sesion()))
    );
  }

  private async montar(visita: VisitaMf) {
    const finalizar = this.carga.iniciar(visita.fin.signal);
    try {
      const modulo = await this.cargador.cargar(visita.mf);
      if (!this.vigente(visita)) return;
      const promesa = modulo.montar(visita.raiz, visita.contexto, this.servicios.crear(visita));
      if (!(promesa instanceof Promise)) {
        void this.desmontar(promesa);
        throw new Error('El montaje debe ser asíncrono.');
      }
      const montaje: unknown = await promesa;
      if (!this.vigente(visita) || !esMontaje(montaje)) {
        void this.desmontar(montaje);
        if (!this.vigente(visita)) return;
        throw new Error('El montaje incumple el contrato.');
      }
      visita.montaje = montaje;
      this.actualizar(visita);
    } catch {
      this.fallar(visita);
    } finally {
      finalizar();
    }
  }

  private actualizar(visita: VisitaMf) {
    try {
      // La primera actualización también se entrega si la URL no cambió durante el montaje.
      const montaje = visita.montaje;
      if (!montaje) return;
      const resultado: unknown = montaje.actualizar(visita.contexto);
      if (resultado !== undefined) {
        void Promise.resolve(resultado).catch(() =>
          console.warn('Actualización asíncrona rechazada.'),
        );
        throw new Error('actualizar debe ser síncrono y devolver undefined.');
      }
      if (!this.vigente(visita)) return;
      visita.activa = true;
      this.fase.set(EstadoMf.Activo);
    } catch {
      this.fallar(visita);
    }
  }

  private fallar(visita: VisitaMf) {
    if (this.actual !== visita) return;
    this.retirar();
    this.fase.set(EstadoMf.Error);
  }

  private retirar() {
    const visita = this.actual;
    if (!visita) return;
    this.actual = undefined;
    visita.cerrando = visita.activa;
    visita.activa = false;
    try {
      visita.raiz.remove();
      visita.fin.abort();
      void this.desmontar(visita.montaje);
    } finally {
      visita.cerrando = false;
    }
  }

  private async desmontar(valor: unknown) {
    if (
      !valor ||
      typeof valor !== 'object' ||
      !('desmontar' in valor) ||
      typeof valor.desmontar !== 'function'
    )
      return;
    try {
      await valor.desmontar();
    } catch {
      console.warn('No se completó el desmontaje del MF.');
    }
  }
}
