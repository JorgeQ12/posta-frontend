import type { ServicioAcceso } from '../acceso/acceso-shell.model.js';
import type { ServicioCarga } from '../carga/carga-shell.model.js';
import type { ServicioDocumentos } from '../documentos/documentos-shell.model.js';
import type { ServicioCambiosTarifa } from '../eventos/cambios-tarifa.model.js';
import type { ServicioModales } from '../modales/modales-shell.model.js';
import type { ServicioNavegacion } from '../navegacion/navegacion-shell.model.js';
import type { EstadoVisita } from '../sesion/sesion-shell.model.js';

/** El Shell concede solo las capacidades necesarias para cada visita. */
export interface ServiciosShell {
  readonly carga?: ServicioCarga;
  readonly cambiosTarifa?: ServicioCambiosTarifa;
  readonly documentos?: ServicioDocumentos;
  readonly modales?: ServicioModales;
  readonly navegacion?: ServicioNavegacion;
  /** El Shell comprueba la sesión en ambos casos. Solo el aviso global puede abrir un modal. */
  readonly informarErrorHttp?: (estado: number, aviso: 'local' | 'global') => void;
  readonly estado?: EstadoVisita;
  /** Revocación de la visita, independiente de la cancelación propia de cada consulta. */
  readonly fin?: AbortSignal;
  readonly acceso?: ServicioAcceso;
}
