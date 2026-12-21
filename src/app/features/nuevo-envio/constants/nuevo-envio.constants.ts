export const PASO = { cotizacion: 0, personas: 1, revision: 2 } as const;
export const ROL = { remitente: 'remitente', destinatario: 'destinatario' } as const;
export const UNIDAD = { metros: 'm', centimetros: 'cm' } as const;
export const CAMPO = {
  paquete: 'paquete',
  peso: 'peso',
  largo: 'largo',
  ancho: 'ancho',
  alto: 'alto',
  tipoDocumento: 'tipoDocumento',
  documento: 'documento',
  primerNombre: 'primerNombre',
  segundoNombre: 'segundoNombre',
  primerApellido: 'primerApellido',
  segundoApellido: 'segundoApellido',
  telefono: 'telefono',
  idCiudad: 'idCiudad',
  direccion: 'direccion',
} as const;

export const FORMATO_ENVIO = {
  medida: '1.0-8',
  volumen: '1.0-12',
} as const;
export const ENTRADA = { eliminar: 'delete', insertar: 'insertText' } as const;
