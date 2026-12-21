import type { TipoDocumentoVenta } from '../../enums/documentos/tipo-documento-venta.enum.js';

/** Datos impresos del remitente o del destinatario en el momento de la venta. */
export interface PersonaDocumento {
  readonly tipoDocumento: string;
  readonly documento: string;
  readonly primerNombre: string;
  readonly segundoNombre?: string | null;
  readonly primerApellido: string;
  readonly segundoApellido?: string | null;
  readonly telefono: string;
  readonly direccion: string;
  readonly nombreCiudad: string;
}

/** Valores registrados. La guía conserva todos sus dígitos y el cobro no se recalcula. */
export interface EnvioDocumento {
  readonly numeroGuia: string;
  readonly fechaCreacion: string;
  readonly remitente: PersonaDocumento;
  readonly destinatario: PersonaDocumento;
  readonly paquete: {
    readonly peso: number;
    readonly largo: number;
    readonly ancho: number;
    readonly alto: number;
    readonly valorDeclarado: number;
  };
  readonly cobro: {
    readonly volumen: number;
    readonly flete: number;
    readonly tasaRecargo: number;
    readonly recargo: number;
    readonly subtotal: number;
    readonly porcentajeIva: number;
    readonly iva: number;
    readonly total: number;
  };
}

export interface DocumentoVenta {
  readonly tipo: TipoDocumentoVenta;
  readonly envio: EnvioDocumento;
}

/** El Shell presenta ambas hojas y deja la impresión en manos del operador. */
export interface ServicioDocumentos {
  /** Finaliza al cerrar el visor o retirar la visita que lo abrió. */
  abrir(documento: DocumentoVenta): Promise<void>;
}
