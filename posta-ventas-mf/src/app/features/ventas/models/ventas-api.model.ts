import type { EnvioDocumento, PersonaDocumento } from 'posta-mf-contrato';

/** Dirección de origen o destino en la fecha de venta. */
interface UbicacionVenta {
  readonly ciudad: string;
  readonly direccion: string;
}

/** El listado consume los campos originales del reporte, incluidos los dígitos de la guía. */
export interface Venta {
  readonly numeroGuia: string;
  readonly fechaCreacion: string;
  readonly origen: UbicacionVenta;
  readonly destino: UbicacionVenta;
  readonly peso: number;
  readonly valorDeclarado: number;
}

/** El servidor numera desde uno y calcula el total después de filtrar por prefijo. */
export interface PaginaVentas {
  readonly pagina: number;
  readonly tamano: number;
  readonly totalRegistros: number;
  readonly ventas: readonly Venta[];
}

/** El historial devuelve ambas claves aunque no haya segundo nombre o apellido. */
export interface PersonaRegistrada extends PersonaDocumento {
  readonly segundoNombre: string | null;
  readonly segundoApellido: string | null;
}

/** El detalle contiene los importes originales que necesita el visor. */
export interface Envio extends EnvioDocumento {
  readonly remitente: PersonaRegistrada;
  readonly destinatario: PersonaRegistrada;
}
