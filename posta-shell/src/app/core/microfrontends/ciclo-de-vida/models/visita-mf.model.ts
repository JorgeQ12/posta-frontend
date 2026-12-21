import type { ContextoShell, Montaje } from 'posta-mf-contrato';
import type { Sesion } from '../../../autenticacion/models/sesion.model';
import type { DefinicionMf } from '../../models/definicion-mf.model';

/** Estado de una visita y recursos liberados al abandonar su contenedor. */
export interface VisitaMf {
  readonly mf: DefinicionMf;
  readonly raiz: HTMLElement;
  readonly sesion: Sesion | null;
  readonly fin: AbortController;
  contexto: ContextoShell;
  montaje?: Montaje;
  activa: boolean;
  cerrando: boolean;
}
