import { HttpClient, HttpContext, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, of, throwError } from 'rxjs';
import { EN_SEGUNDO_PLANO } from '../../../core/config/http.config';
import type {
  Envio,
  Paquete,
  PersonaRegistrada,
  TipoDocumento,
} from '../../../shared/models/detalle-envio.model';
import { ENDPOINTS_ADMISION } from '../config/admision.endpoints';
import type { Cotizacion } from '../models/cotizacion.model';
import type { Ciudad, RegistroEnvio } from '../models/registro-envio.model';

@Injectable({ providedIn: 'root' })
export class AdmisionService {
  private readonly http = inject(HttpClient);

  /** Obtiene el catálogo de origen y destino para ambos formularios. */
  consultarCiudades() {
    return this.http.get<Ciudad[]>(ENDPOINTS_ADMISION.ciudades);
  }

  /** Recupera los últimos datos del cliente o devuelve null si aún no tiene envíos. */
  consultarCliente(tipoDocumento: TipoDocumento, documento: string) {
    return this.http
      .get<PersonaRegistrada>(ENDPOINTS_ADMISION.clientes, { params: { tipoDocumento, documento } })
      .pipe(
        catchError((error: HttpErrorResponse) =>
          error.status === HttpStatusCode.NotFound ? of(null) : throwError(() => error),
        ),
      );
  }

  /** Cotiza el paquete sin reservar un número de guía. */
  cotizar(paquete: Paquete, segundoPlano = false) {
    return this.http.post<Cotizacion>(ENDPOINTS_ADMISION.cotizar, paquete, {
      context: new HttpContext().set(EN_SEGUNDO_PLANO, segundoPlano),
    });
  }

  /** Solicita el registro de la venta con el importe aceptado y recibe la guía asignada. */
  registrar(datos: RegistroEnvio) {
    return this.http.post<Envio>(ENDPOINTS_ADMISION.envios, datos);
  }
}
