import { MODULO_EXPUESTO, type ModuloMicrofrontend, type Montaje } from 'posta-mf-contrato';

MODULO_EXPUESTO satisfies './montar';
declare const resultado: Awaited<ReturnType<ModuloMicrofrontend['montar']>>;
resultado satisfies Montaje;

// @ts-expect-error Los consumidores importan la raíz y no las declaraciones internas.
export type MontajeInterno = import('posta-mf-contrato/dist/index.js').Montaje;
// @ts-expect-error Las fuentes del paquete no se publican como subrutas.
export type ContextoInterno = import('posta-mf-contrato/src/index.js').ContextoShell;
