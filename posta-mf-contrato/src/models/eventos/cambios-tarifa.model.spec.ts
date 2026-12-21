import type { ServicioCambiosTarifa } from 'posta-mf-contrato';

declare const canal: ServicioCambiosTarifa;
const retirar = canal.suscribir((dato) => {
  // @ts-expect-error Cada MF valida el dato de la tarifa antes de leer su versión.
  dato.idTarifa;
});
retirar() satisfies void;
canal.publicar?.({ idTarifa: 1 });

({ suscribir: () => () => {} }) satisfies ServicioCambiosTarifa;
// @ts-expect-error Una suscripción debe ofrecer una función para dejar de escuchar.
({ suscribir: () => undefined }) satisfies ServicioCambiosTarifa;
// @ts-expect-error El Shell puede conceder solo lectura.
canal.publicar({ idTarifa: 1 });
