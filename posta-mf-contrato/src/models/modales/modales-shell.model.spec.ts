import {
  TipoModal,
  type ResultadoModal,
  type ServicioModales,
  type SolicitudModal,
  type SolicitudModalConfirmacion,
} from 'posta-mf-contrato';

declare const modales: ServicioModales;
declare const fin: AbortSignal;
const venta: SolicitudModalConfirmacion = {
  tipo: TipoModal.Confirmacion,
  titulo: 'Confirmar venta',
  texto: 'Se registrará el envío.',
  etiquetaConfirmar: 'Confirmar',
  icono: 'paquete',
};
const aviso: SolicitudModal = { tipo: TipoModal.Error, estado: 503 };
modales.mostrar(venta, fin) satisfies Promise<ResultadoModal>;
modales.mostrar(aviso) satisfies Promise<ResultadoModal>;

// @ts-expect-error Un aviso requiere el estado HTTP.
modales.mostrar({ tipo: TipoModal.Error });
// @ts-expect-error El Shell controla el texto del aviso.
modales.mostrar({ ...aviso, texto: 'Mensaje de la API' });
// @ts-expect-error Una confirmación necesita la etiqueta de la acción y el icono.
modales.mostrar({ tipo: TipoModal.Confirmacion, titulo: 'Venta', texto: 'Confirmar' });
// @ts-expect-error No se admiten componentes Angular en la solicitud.
modales.mostrar({ ...venta, componente: {} });
// @ts-expect-error La confirmación no se interpreta como un booleano.
modales.mostrar(venta) satisfies Promise<boolean>;
