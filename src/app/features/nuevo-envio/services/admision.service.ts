import { ENDPOINTS_ADMISION } from '../config/admision.endpoints';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Envio } from '../../../shared/models/detalle-envio.model';
import type { Ciudad, RegistroEnvio } from '../models/registro-envio.model';

@Injectable({ providedIn: 'root' })
export class AdmisionService {
  private readonly http = inject(HttpClient);

  /** Obtiene el catálogo de origen y destino para ambos formularios. */
  consultarCiudades() {
    return this.http.get<Ciudad[]>(ENDPOINTS_ADMISION.ciudades);
  }

  /** Solicita el registro de la venta con el importe aceptado y recibe la guía asignada. */
  registrar(datos: RegistroEnvio) {
    return this.http.post<Envio>(ENDPOINTS_ADMISION.envios, datos);
  }
}
