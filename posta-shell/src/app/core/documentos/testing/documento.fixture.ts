import { TipoDocumentoVenta, type DocumentoVenta } from 'posta-mf-contrato';

export function documentoVenta(tipo = TipoDocumentoVenta.Guia): DocumentoVenta {
  const persona = {
    tipoDocumento: 'CC',
    documento: '000000',
    primerNombre: 'Ana',
    primerApellido: 'Ejemplo',
    telefono: '0000000000',
    direccion: 'Calle de ejemplo',
    nombreCiudad: 'Bogotá',
  };
  return {
    tipo,
    envio: {
      numeroGuia: '00123456',
      fechaCreacion: '2026-01-02T03:00:00Z',
      remitente: persona,
      destinatario: { ...persona, primerNombre: 'Juan', nombreCiudad: 'Cali' },
      paquete: { peso: 2, largo: 0.4, ancho: 0.3, alto: 0.2, valorDeclarado: 10000 },
      cobro: {
        volumen: 0.024,
        flete: 1000,
        tasaRecargo: 0,
        recargo: 0,
        subtotal: 1000,
        porcentajeIva: 0.19,
        iva: 190,
        total: 1190,
      },
    },
  };
}
