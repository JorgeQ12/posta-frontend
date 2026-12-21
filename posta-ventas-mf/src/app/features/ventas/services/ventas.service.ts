import { HttpClient, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  EMPTY,
  Subject,
  catchError,
  finalize,
  of,
  switchMap,
  tap,
  timer,
  type Observable,
} from 'rxjs';
import { ENDPOINTS_VENTAS } from '../config/endpoints-ventas.config';
import { CONSULTA_VENTAS } from '../constants/consulta-ventas.constants';
import { ErrorVentas } from '../enums/ventas.enum';
import { paginaDeEnvio } from '../mappers/pagina-de-envio.mapper';
import type { Envio, PaginaVentas } from '../models/ventas-api.model';
import type { ConsultaVentas, FalloConsulta } from '../models/ventas.model';
import { esGuiaCompleta } from '../validators/guia.validator';

/**
 * Mantiene una consulta activa por página de Ventas. Al cambiar el filtro o destruir
 * la página cancela tanto la espera de escritura como la solicitud a Admisión.
 */
@Injectable()
export class VentasService {
  private readonly http = inject(HttpClient);
  private readonly consultas = new Subject<ConsultaVentas | null>();
  private readonly datos = signal<PaginaVentas | Envio | null>(null);
  private readonly fallo = signal<FalloConsulta | null>(null);
  private readonly hayConsultaActiva = signal(false);

  readonly error = this.fallo.asReadonly();
  readonly estaConsultando = this.hayConsultaActiva.asReadonly();
  readonly resultado = computed(() => {
    const datos = this.datos();
    return datos && 'numeroGuia' in datos ? paginaDeEnvio(datos) : datos;
  });

  constructor() {
    this.consultas
      .pipe(
        switchMap((consulta) => this.ejecutar(consulta)),
        takeUntilDestroyed(),
      )
      .subscribe();
  }

  /**
   * Al escribir busca por prefijo y al confirmar una guía completa pide el envío exacto.
   * @param guia Texto validado. La cadena vacía recupera el historial y null cancela la búsqueda.
   */
  buscar(guia: string | null, confirmada: boolean): void {
    this.datos.set(null);
    if (guia === null) {
      this.consultas.next(null);
    } else if (confirmada && esGuiaCompleta(guia)) {
      this.consultas.next({ numeroGuia: guia });
    } else {
      this.consultas.next({ pagina: 1, prefijoGuia: guia, demorar: !confirmada && !!guia });
    }
  }

  /** Consulta el prefijo sin demora. Si falla, expone el número de página para reintentar. */
  consultarPagina(pagina: number, prefijoGuia: string): void {
    this.consultas.next({ pagina, prefijoGuia, demorar: false });
  }

  /** Solicita el cobro histórico. Un 404 identifica la guía ausente sin descartar el listado. */
  consultarDocumento(numeroGuia: string, alRecibir: (envio: Envio) => void): void {
    this.consultas.next({ numeroGuia, alRecibir });
  }

  private ejecutar(consulta: ConsultaVentas | null): Observable<PaginaVentas | Envio> {
    this.fallo.set(null);
    if (!consulta) {
      return EMPTY;
    }
    this.hayConsultaActiva.set(true);

    return this.solicitar(consulta).pipe(
      catchError((causa: unknown) => {
        if ('pagina' in consulta) {
          this.datos.set(null);
          this.fallo.set({ tipo: ErrorVentas.Reporte, pagina: consulta.pagina });
        } else if (causa instanceof HttpErrorResponse && causa.status === HttpStatusCode.NotFound) {
          this.fallo.set({ tipo: ErrorVentas.GuiaNoEncontrada, numeroGuia: consulta.numeroGuia });
        } else {
          this.fallo.set({ tipo: ErrorVentas.ConsultaGuia });
        }
        return EMPTY;
      }),
      finalize(() => this.hayConsultaActiva.set(false)),
    );
  }

  private solicitar(consulta: ConsultaVentas): Observable<PaginaVentas | Envio> {
    if ('pagina' in consulta) {
      const reporte = this.consultarReporte(consulta.pagina, consulta.prefijoGuia).pipe(
        tap((pagina) => this.datos.set(pagina)),
      );
      return consulta.demorar
        ? timer(CONSULTA_VENTAS.esperaBusquedaMs).pipe(switchMap(() => reporte))
        : reporte;
    }

    return this.consultarEnvio(consulta.numeroGuia).pipe(
      tap((envio) => {
        if (consulta.alRecibir) {
          consulta.alRecibir(envio);
        } else {
          this.datos.set(envio);
        }
      }),
    );
  }

  private consultarReporte(pagina: number, prefijoGuia: string): Observable<PaginaVentas> {
    return this.http.get<PaginaVentas>(ENDPOINTS_VENTAS.reporte, {
      params: {
        pagina,
        tamano: CONSULTA_VENTAS.tamanoPagina,
        ...(prefijoGuia ? { prefijoGuia } : {}),
      },
    });
  }

  private consultarEnvio(numeroGuia: string): Observable<Envio> {
    // La búsqueda exacta ya devolvió los datos de las dos hojas de esa guía.
    const datos = this.datos();
    if (datos && 'numeroGuia' in datos && datos.numeroGuia === numeroGuia) {
      return of(datos);
    }
    return this.http.get<Envio>(ENDPOINTS_VENTAS.envio(numeroGuia));
  }
}
