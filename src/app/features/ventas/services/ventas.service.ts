import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';

import type { Envio } from '../../../shared/models/detalle-envio.model';
import { ENDPOINTS_VENTAS } from '../config/ventas.endpoints';
import { REPORTE_VENTAS } from '../constants/ventas.constants';
import type { PaginaVentas } from '../models/venta.model';

@Injectable({ providedIn: 'root' })
export class VentasService {
  private readonly http = inject(HttpClient);

  /** Consulta una página del reporte de ventas con el tamaño indicado. */
  consultar(pagina: number, tamano: number = REPORTE_VENTAS.tamanoPagina) {
    return this.http.get<PaginaVentas>(ENDPOINTS_VENTAS.ventas, { params: { pagina, tamano } });
  }

  /** Recupera el envío y el cobro originales por número de guía. */
  consultarEnvio(numeroGuia: number) {
    return this.http.get<Envio>(ENDPOINTS_VENTAS.detalleEnvio(numeroGuia));
  }
}
