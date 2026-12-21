import type { DestinoPortal } from '../../enums/navegacion/destino-portal.enum.js';

/** El Shell resuelve las direcciones de los enlaces y mantiene el historial del portal. */
export interface ServicioNavegacion {
  /** Devuelve el href para los enlaces nativos de una visita activa o null si no procede. */
  enlace(destino: DestinoPortal): string | null;
  /** Navega a la ruta autorizada. Si recibe el clic, respeta los modificadores del navegador. */
  ir(ruta: string, evento?: MouseEvent): Promise<boolean>;
}
