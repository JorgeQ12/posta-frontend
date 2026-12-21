import type { ServicioAcceso, ServiciosShell } from 'posta-mf-contrato';

declare const acceso: ServicioAcceso;
declare const servicios: ServiciosShell;
({}) satisfies ServiciosShell;
({ acceso }) satisfies ServiciosShell;
({ fin: new AbortController().signal }) satisfies ServiciosShell;
servicios.informarErrorHttp?.(401, 'local');
servicios.informarErrorHttp?.(503, 'global');

// @ts-expect-error Solo las visitas autorizadas reciben un visor.
servicios.documentos.abrir;
// @ts-expect-error El consumidor no reemplaza capacidades de la visita.
servicios.acceso = acceso;
// @ts-expect-error El MF no recibe el controlador de la visita.
servicios.fin?.abort();
// @ts-expect-error Solo existen avisos locales y globales.
servicios.informarErrorHttp?.(500, 'modal');
// @ts-expect-error El Shell solo acepta el estado HTTP y el alcance del aviso.
servicios.informarErrorHttp?.({ estado: 401 }, 'local');
// @ts-expect-error La sesión y su cookie permanecen fuera del contrato de servicios.
servicios.sesion;
