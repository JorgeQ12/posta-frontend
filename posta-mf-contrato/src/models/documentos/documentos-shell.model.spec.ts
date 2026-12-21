import {
  TipoDocumentoVenta,
  type DocumentoVenta,
  type EnvioDocumento,
  type PersonaDocumento,
  type ServicioDocumentos,
} from 'posta-mf-contrato';

declare const visor: ServicioDocumentos;
declare const envio: EnvioDocumento;
const guia: DocumentoVenta = { tipo: TipoDocumentoVenta.Guia, envio };
visor.abrir(guia) satisfies Promise<void>;
visor.abrir({ tipo: TipoDocumentoVenta.Factura, envio }) satisfies Promise<void>;
envio.remitente satisfies PersonaDocumento;
envio.destinatario.segundoNombre satisfies string | null | undefined;
envio.numeroGuia satisfies string;

// @ts-expect-error La guía se pasa como texto para conservar todos sus dígitos.
({ ...envio, numeroGuia: 123 }) satisfies EnvioDocumento;
// @ts-expect-error El visor recibe el detalle de la venta, no una fila del reporte.
visor.abrir({ tipo: TipoDocumentoVenta.Guia, envio: { numeroGuia: '1000001' } });
// @ts-expect-error La selección inicial pertenece al vocabulario del contrato.
visor.abrir({ tipo: 'factura', envio });
// @ts-expect-error El cobro original es de solo lectura.
guia.envio.cobro.total = 0;
