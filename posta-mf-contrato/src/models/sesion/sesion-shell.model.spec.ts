import type { EstadoVisita } from 'posta-mf-contrato';

declare const estado: EstadoVisita;
estado.guardar({ paso: 'revision' }) satisfies void;
estado.guardar(null);
const borrador = estado.leer();

// @ts-expect-error El dominio debe validar el borrador antes de usar sus campos.
borrador.paso;
// @ts-expect-error El MF no elige la cuenta de la que recupera el borrador.
estado.leer('otra-cuenta');
// @ts-expect-error Para descartar el borrador se entrega null explícitamente.
estado.guardar();
