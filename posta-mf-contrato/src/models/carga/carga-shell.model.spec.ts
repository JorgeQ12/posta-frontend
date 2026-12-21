import type { ServicioCarga } from 'posta-mf-contrato';

declare const carga: ServicioCarga;
const finalizar = carga.iniciar();
finalizar() satisfies void;

// @ts-expect-error El aspecto del indicador pertenece al Shell.
carga.iniciar({ mensaje: 'Cargando' });
// @ts-expect-error La visita libera su propia operación sin identificar a otros consumidores.
finalizar('otra-visita');
// @ts-expect-error Iniciar debe entregar la función de cierre inmediatamente.
({ iniciar: async () => () => {} }) satisfies ServicioCarga;
