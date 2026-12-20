import type { Envio } from '../../../shared/models/detalle-envio.model';

interface Ubicacion {
  ciudad: string;
  direccion: string;
}

export interface Venta {
  numeroGuia: number;
  fechaCreacion: string;
  origen: Ubicacion;
  destino: Ubicacion;
  peso: number;
  valorDeclarado: number;
}

export interface PaginaVentas {
  pagina: number;
  tamano: number;
  totalRegistros: number;
  ventas: Venta[];
}

/** Convierte el detalle histórico en una fila del reporte con las direcciones de esa venta. */
export function resumirEnvio(envio: Envio): Venta {
  const { numeroGuia, fechaCreacion, remitente, destinatario, paquete } = envio;
  return {
    numeroGuia,
    fechaCreacion,
    origen: { ciudad: remitente.nombreCiudad, direccion: remitente.direccion },
    destino: { ciudad: destinatario.nombreCiudad, direccion: destinatario.direccion },
    peso: paquete.peso,
    valorDeclarado: paquete.valorDeclarado,
  };
}
