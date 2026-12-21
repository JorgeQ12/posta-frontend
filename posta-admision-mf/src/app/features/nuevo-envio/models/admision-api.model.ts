/** Identificación del remitente y del destinatario según el catálogo de la API. */
export type TipoDocumento = 'CC' | 'CE' | 'NIT' | 'Pasaporte';

/** Identificador de ciudad usado en el registro y etiqueta para la selección. */
export interface Ciudad {
  readonly idCiudad: string;
  readonly nombre: string;
}

/** Identificación, nombre y datos de contacto entregados para un envío. */
export interface Persona {
  readonly tipoDocumento: TipoDocumento;
  readonly documento: string;
  readonly primerNombre: string;
  readonly segundoNombre?: string | null;
  readonly primerApellido: string;
  readonly segundoApellido?: string | null;
  readonly telefono: string;
  readonly direccion: string;
  readonly idCiudad: string;
}

/** La consulta de clientes y los documentos incluyen el nombre de la ciudad. */
export interface PersonaRegistrada extends Persona {
  readonly nombreCiudad: string;
}

/** Peso en kg, lados en metros y valor en pesos colombianos enteros. */
export interface Paquete {
  readonly peso: number;
  readonly largo: number;
  readonly ancho: number;
  readonly alto: number;
  readonly valorDeclarado: number;
}

/** Desglose en pesos y m³ que comparten la venta y la contrapropuesta de un conflicto de precio. */
export interface Cobro {
  readonly volumen: number;
  readonly flete: number;
  readonly tasaRecargo: number;
  readonly recargo: number;
  readonly subtotal: number;
  readonly porcentajeIva: number;
  readonly iva: number;
  readonly total: number;
}

interface BaseTarifa {
  readonly idTarifa: number;
  readonly precioBase: number;
  readonly kilosBase: number;
  readonly precioKiloExtra: number;
}

/** Topes y recargos vigentes para estimar el cobro mientras se consulta el precio oficial. */
export interface Tarifa extends BaseTarifa {
  readonly porcentajeIva: number;
  readonly valorMaximo: number;
  readonly volumenMaximo: number;
  readonly recargos: readonly {
    readonly desde: number;
    readonly hasta: number;
    readonly tasa: number;
  }[];
}

/** El servidor identifica la tarifa con la que calculó el precio. */
export type Cotizacion = Cobro & BaseTarifa;

/** Solicitud de venta tras aceptar el precio mostrado al cliente. */
export interface RegistroEnvio {
  readonly remitente: Persona;
  readonly destinatario: Persona;
  readonly paquete: Paquete;
  readonly totalAceptado: number;
}

/** Respuesta de la venta. La guía se conserva como texto para evitar perder dígitos. */
export interface Envio {
  readonly numeroGuia: string;
  readonly fechaCreacion: string;
  readonly remitente: PersonaRegistrada;
  readonly destinatario: PersonaRegistrada;
  readonly paquete: Paquete;
  readonly cobro: Cobro;
}
