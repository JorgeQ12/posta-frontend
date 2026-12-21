import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import type { Envio } from '../../../shared/models/detalle-envio.model';
import { ENDPOINTS_VENTAS } from '../config/ventas.endpoints';
import { REPORTE_VENTAS } from '../constants/ventas.constants';
import type { PaginaVentas } from '../models/venta.model';

@Injectable({ providedIn: 'root' })
export class VentasService {
  private readonly http = inject(HttpClient);

  /** Consulta las ventas que empiezan por el prefijo indicado, con paginación en el servidor. */
  consultar(pagina: number, prefijoGuia: string) {
    const params = {
      pagina,
      tamano: REPORTE_VENTAS.tamanoPagina,
      ...(prefijoGuia ? { prefijoGuia } : {}),
    };
    return this.http.get<PaginaVentas>(ENDPOINTS_VENTAS.ventas, { params });
  }

  /** Recupera el envío y el cobro originales por número de guía. */
  consultarEnvio(numeroGuia: string) {
    return this.http.get<Envio>(ENDPOINTS_VENTAS.detalleEnvio(numeroGuia));
  }
}
