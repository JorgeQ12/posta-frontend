export const TIPOS_DOCUMENTO = {
  cc: 'CC',
  ce: 'CE',
  nit: 'NIT',
  pasaporte: 'Pasaporte',
} as const;

export const DOCUMENTOS = {
  guia: 'guia',
  factura: 'factura',
} as const;

export type TipoDocumentoVenta = (typeof DOCUMENTOS)[keyof typeof DOCUMENTOS];
