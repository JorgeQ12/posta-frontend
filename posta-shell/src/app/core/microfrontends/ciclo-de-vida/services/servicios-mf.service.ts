import { HttpStatusCode } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import {
  DestinoPortal,
  ResultadoIngreso,
  TipoModal,
  type ServicioDocumentos,
  type ServicioNavegacion,
  type ServiciosShell,
} from 'posta-mf-contrato';
import { RUTAS } from '../../../config/rutas.config';
import type { Sesion } from '../../../autenticacion/models/sesion.model';
import { SesionService } from '../../../autenticacion/services/sesion.service';
import { CargaService } from '../../../carga/services/carga.service';
import { DocumentosService } from '../../../documentos/services/documentos.service';
import { ModalService, resultadoDescarte } from '../../../modales/services/modal.service';
import { LOGIN } from '../../catalogo/config/catalogo-mf.config';
import type { VisitaMf } from '../models/visita-mf.model';
import { cambiosTarifa } from '../utils/cambios-tarifa.util';

/** Vincula las capacidades del portal a una visita y a la identidad que la abrió. */
@Injectable({ providedIn: 'root' })
export class ServiciosMfService {
  private readonly sesiones = inject(SesionService);
  private readonly carga = inject(CargaService);
  private readonly documentos = inject(DocumentosService);
  private readonly modales = inject(ModalService);
  private readonly router = inject(Router);
  private readonly borradores = new WeakMap<Sesion, unknown>();

  /** El acceso público delega el ingreso. Solo Admisión conserva un borrador entre visitas. */
  crear(visita: VisitaMf): ServiciosShell {
    const fin = visita.fin.signal;
    const activa = () => visita.activa && !fin.aborted;
    if (visita.mf.id === LOGIN.id) {
      return {
        fin,
        acceso: {
          ingresar: (datos) =>
            activa()
              ? this.sesiones.ingresar(datos, fin)
              : Promise.resolve(ResultadoIngreso.Cancelado),
        },
      };
    }

    const sesion = visita.sesion;
    if (!sesion) throw new Error('El MF requiere una sesión vigente.');
    const vigente = () => activa() && sesion === this.sesiones.sesion();
    const servicios: ServiciosShell = {
      fin,
      carga: { iniciar: () => (vigente() ? this.carga.iniciar(fin) : () => {}) },
      informarErrorHttp: (estado, aviso) => {
        if (!vigente()) return;
        if (estado === HttpStatusCode.Unauthorized) {
          this.sesiones.vencer(sesion);
        } else if (aviso === 'global') {
          void this.modales.mostrar({ tipo: TipoModal.Error, estado }, fin);
        }
      },
    };
    if (visita.mf.rutaBase === RUTAS.tarifas) {
      return { ...servicios, cambiosTarifa: cambiosTarifa(fin, vigente, true) };
    }
    const documentos: ServicioDocumentos = {
      abrir: (vista) => (vigente() ? this.documentos.abrir(vista, fin) : Promise.resolve()),
    };
    if (visita.mf.rutaBase === RUTAS.ventas) {
      return {
        ...servicios,
        documentos,
        navegacion: this.navegacion(DestinoPortal.NuevoEnvio, vigente),
      };
    }
    if (visita.mf.rutaBase !== RUTAS.nuevoEnvio) return servicios;
    return {
      ...servicios,
      documentos,
      navegacion: this.navegacion(DestinoPortal.Tarifas, vigente),
      cambiosTarifa: cambiosTarifa(fin, vigente, false),
      modales: {
        mostrar: async (solicitud, cancelar) => {
          const descarte = resultadoDescarte(solicitud.tipo);
          if (!vigente()) return descarte;
          const limite = cancelar ? AbortSignal.any([fin, cancelar]) : fin;
          const respuesta = await this.modales.mostrar(solicitud, limite);
          return vigente() && !limite.aborted ? respuesta : descarte;
        },
      },
      estado: {
        leer: () => (vigente() ? structuredClone(this.borradores.get(sesion)) : undefined),
        guardar: (valor) => {
          // El formulario entrega el último borrador durante la destrucción síncrona.
          if (!vigente() && !(visita.cerrando && sesion === this.sesiones.sesion())) return;
          if (valor == null) this.borradores.delete(sesion);
          else this.borradores.set(sesion, structuredClone(valor));
        },
      },
    };
  }

  /** El destino se fija al crear la visita. El MF obtiene la misma URL para el enlace y el router. */
  private navegacion(destino: DestinoPortal, vigente: () => boolean): ServicioNavegacion {
    const ruta = RUTAS[destino];
    return {
      enlace: (pedido) => (vigente() && pedido === destino ? ruta : null),
      ir: async (solicitada, evento) => {
        if (evento) {
          if (
            evento.button !== 0 ||
            evento.ctrlKey ||
            evento.metaKey ||
            evento.shiftKey ||
            evento.altKey
          ) {
            return false;
          }
          evento.preventDefault();
        }
        if (!vigente() || solicitada !== ruta) return false;
        try {
          return await this.router.navigateByUrl(ruta);
        } catch {
          return false;
        }
      },
    };
  }
}
