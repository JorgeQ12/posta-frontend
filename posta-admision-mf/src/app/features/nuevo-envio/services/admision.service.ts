import { HttpClient, HttpContext, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, map, of, throwError } from 'rxjs';
import { EN_SEGUNDO_PLANO } from '../../../core/interceptors/tokens/segundo-plano.token';
import { ENDPOINTS_ADMISION } from '../config/endpoints-admision.config';
import type { Paquete, RegistroEnvio, TipoDocumento } from '../models/admision-api.model';
import {
  esCatalogo,
  esCliente,
  esCobro,
  esCotizacion,
  esEnvio,
  esObjeto,
  esTarifa,
} from '../validators/admision-api.validator';

function validarRespuesta<T>(acepta: (dato: unknown) => dato is T) {
  return map((dato: unknown) => {
    if (!acepta(dato)) {
      throw new Error('Respuesta de Admisión no válida.');
    }
    return dato;
  });
}

/** Transporte de Admisión. Cada suscriptor puede cancelar su propia petición. */
@Injectable()
export class AdmisionService {
  private readonly http = inject(HttpClient);

  /** Solicita las ciudades disponibles tanto para el origen como para el destino. */
  consultarCiudades() {
    return this.http.get<unknown>(ENDPOINTS_ADMISION.ciudades).pipe(validarRespuesta(esCatalogo));
  }

  /** Un cliente desconocido puede registrarse manualmente. Otros fallos requieren reintento o edición. */
  consultarCliente(tipoDocumento: TipoDocumento, documento: string) {
    return this.http
      .get<unknown>(ENDPOINTS_ADMISION.clientes, {
        params: { tipoDocumento, documento },
      })
      .pipe(
        validarRespuesta(esCliente),
        catchError((error: unknown) =>
          error instanceof HttpErrorResponse && error.status === HttpStatusCode.NotFound
            ? of(null)
            : throwError(() => error),
        ),
      );
  }

  /** Lee los topes y tramos publicados. La actualización automática es silenciosa. */
  consultarTarifa(fondo: boolean) {
    return this.http
      .get<unknown>(ENDPOINTS_ADMISION.vigente, {
        context: new HttpContext().set(EN_SEGUNDO_PLANO, fondo),
      })
      .pipe(validarRespuesta(esTarifa));
  }

  /** Pide el precio de las medidas vigentes sin crear una guía. */
  cotizar(paquete: Paquete, fondo: boolean) {
    return this.http
      .post<unknown>(ENDPOINTS_ADMISION.cotizar, paquete, {
        context: new HttpContext().set(EN_SEGUNDO_PLANO, fondo),
      })
      .pipe(validarRespuesta(esCotizacion));
  }

  /** Registra la venta una sola vez por aceptación. El llamador gestiona los conflictos de precio. */
  registrar(solicitud: RegistroEnvio) {
    return this.http
      .post<unknown>(ENDPOINTS_ADMISION.registrar, solicitud)
      .pipe(validarRespuesta(esEnvio));
  }

  /** Distingue un precio nuevo de otros conflictos y conserva los mensajes por campo de la API. */
  interpretarError(causa: unknown) {
    const error = causa instanceof HttpErrorResponse ? causa : null;
    const cuerpo: unknown = error?.error;
    const problema: Record<string, unknown> = esObjeto(cuerpo) ? cuerpo : {};
    const { detail, errors, cotizacion } = problema;
    const mensajes = esObjeto(errors)
      ? Object.values(errors)
          .flat()
          .filter((mensaje) => typeof mensaje === 'string')
      : [];
    return {
      detalle: typeof detail === 'string' ? detail : undefined,
      mensajes: mensajes.join(' '),
      rechazada: error?.status === HttpStatusCode.Forbidden,
      fueraDeLimites: error?.status === HttpStatusCode.UnprocessableEntity,
      cotizacion:
        error?.status === HttpStatusCode.Conflict && esCobro(cotizacion) ? cotizacion : null,
    };
  }
}
