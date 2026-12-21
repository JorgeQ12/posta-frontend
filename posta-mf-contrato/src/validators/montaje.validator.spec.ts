import { esMontaje, type Montaje } from 'posta-mf-contrato';

declare const respuesta: unknown;
if (esMontaje(respuesta)) {
  respuesta satisfies Montaje;
  respuesta.desmontar() satisfies void | Promise<void>;
}

// @ts-expect-error Una respuesta sin validar sigue siendo desconocida.
respuesta satisfies Montaje;
