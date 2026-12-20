import { ENDPOINTS_TARIFAS } from '../config/tarifas.endpoints';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Paquete } from '../models/detalle-envio.model';
import { Cotizacion, Tarifa } from '../models/tarifa.model';

@Injectable({ providedIn: 'root' })
export class TarifasService {
  private readonly http = inject(HttpClient);

  /** Obtiene los parámetros actuales para estimar precios y comprobar topes. */
  vigente() {
    return this.http.get<Tarifa>(ENDPOINTS_TARIFAS.vigente);
  }

  /** Solicita el cobro del paquete sin reservar un número de guía. */
  cotizar(paquete: Paquete) {
    return this.http.post<Cotizacion>(ENDPOINTS_TARIFAS.cotizar, paquete);
  }
}
