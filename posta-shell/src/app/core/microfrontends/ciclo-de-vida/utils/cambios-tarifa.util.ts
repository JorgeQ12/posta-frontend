import type { ServicioCambiosTarifa } from 'posta-mf-contrato';
import { environment } from '../../../../../environments/environment';

/** El canal conserva el nombre que usan las pestañas de Posta. El dato lo valida cada MF. */
export function cambiosTarifa(
  fin: AbortSignal,
  vigente: () => boolean,
  puedePublicar: boolean,
): ServicioCambiosTarifa | undefined {
  if (fin.aborted || typeof BroadcastChannel === 'undefined') return undefined;
  let canal: BroadcastChannel;
  try {
    canal = new BroadcastChannel(environment.apiUrl + '/tarifas/vigente');
  } catch {
    // Un navegador con mensajería restringida aún puede trabajar con la API.
    return undefined;
  }
  fin.addEventListener('abort', () => canal.close(), { once: true });

  const servicio: ServicioCambiosTarifa = {
    suscribir(recibir) {
      if (!vigente()) return () => {};
      const notificar = ({ data }: MessageEvent<unknown>) => {
        if (vigente()) recibir(data);
      };
      canal.addEventListener('message', notificar, { signal: fin });
      return () => canal.removeEventListener('message', notificar);
    },
  };
  if (puedePublicar) {
    servicio.publicar = (dato) => {
      if (vigente()) canal.postMessage(dato);
    };
  }
  return servicio;
}
