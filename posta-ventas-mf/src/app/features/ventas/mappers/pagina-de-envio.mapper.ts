import type { Envio, PaginaVentas, PersonaRegistrada } from '../models/ventas-api.model';

function ubicacion({ nombreCiudad, direccion }: PersonaRegistrada) {
  return { ciudad: nombreCiudad, direccion };
}

/** Representa una coincidencia exacta como una sola fila sin perder las direcciones originales. */
export function paginaDeEnvio(envio: Envio): PaginaVentas {
  return {
    pagina: 1,
    tamano: 1,
    totalRegistros: 1,
    ventas: [
      {
        numeroGuia: envio.numeroGuia,
        fechaCreacion: envio.fechaCreacion,
        origen: ubicacion(envio.remitente),
        destino: ubicacion(envio.destinatario),
        peso: envio.paquete.peso,
        valorDeclarado: envio.paquete.valorDeclarado,
      },
    ],
  };
}
