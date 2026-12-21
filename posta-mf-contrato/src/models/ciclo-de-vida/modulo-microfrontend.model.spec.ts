import type { ContextoShell, ModuloMicrofrontend, Montaje, ServiciosShell } from 'posta-mf-contrato';

declare const contenedor: HTMLElement;
declare const contexto: ContextoShell;
declare const servicios: ServiciosShell;
declare const remoto: ModuloMicrofrontend;
const pendiente: Promise<Montaje> = remoto.montar(contenedor, contexto, servicios);
const visita = await pendiente;
visita.actualizar(contexto) satisfies undefined;
visita.puedeSalir?.() satisfies boolean | undefined;
visita.desmontar() satisfies void | Promise<void>;

const minimo: Montaje = { actualizar: () => undefined, desmontar: () => undefined };
({ montar: async () => minimo }) satisfies ModuloMicrofrontend;
({ ...minimo, puedeSalir: () => false, desmontar: async () => {} }) satisfies Montaje;

// @ts-expect-error El montaje debe ser asíncrono.
({ montar: () => minimo }) satisfies ModuloMicrofrontend;
// @ts-expect-error El tercer argumento sigue siendo obligatorio aunque esté vacío.
remoto.montar(contenedor, contexto);
// @ts-expect-error Solo se activa después de una actualización síncrona.
({ ...minimo, actualizar: async () => {} }) satisfies Montaje;
// @ts-expect-error Actualizar no devuelve un valor de negocio.
({ ...minimo, actualizar: () => true }) satisfies Montaje;
// @ts-expect-error El guard requiere una respuesta inmediata.
({ ...minimo, puedeSalir: async () => true }) satisfies Montaje;
// @ts-expect-error Siempre se exige un desmontaje.
({ actualizar: () => undefined }) satisfies Montaje;
// @ts-expect-error Siempre se exige una actualización.
({ desmontar: () => undefined }) satisfies Montaje;
