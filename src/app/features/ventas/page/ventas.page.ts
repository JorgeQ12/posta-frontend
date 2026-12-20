import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucideSearch } from '@lucide/angular';
import { finalize } from 'rxjs';

import { SesionService } from '../../../core/services/sesion.service';
import { VistaDocumentoComponent } from '../../../shared/components/vista-documento/vista-documento.component';
import type { TipoDocumentoVenta } from '../../../shared/constants/documentos.constants';
import { PERMISOS } from '../../../core/constants/permisos.constants';
import { RUTAS } from '../../../config/rutas.config';
import { REPORTE_VENTAS, TEXTOS_VENTAS } from '../constants/ventas.constants';
import type { Envio } from '../../../shared/models/detalle-envio.model';
import { ListadoVentasComponent } from '../components/listado-ventas/listado-ventas.component';
import { type PaginaVentas, resumirEnvio } from '../models/venta.model';
import { VentasService } from '../services/ventas.service';

@Component({
  selector: 'app-ventas',
  imports: [RouterLink, LucidePlus, LucideSearch, ListadoVentasComponent, VistaDocumentoComponent],
  templateUrl: './ventas.page.html',
  styleUrl: './ventas.page.css',
})
export class VentasPage implements OnInit {
  private readonly ventas = inject(VentasService);
  private readonly destruir = inject(DestroyRef);
  private paginaActual: number = REPORTE_VENTAS.paginaInicial;
  private coincidencia?: Envio;

  protected readonly sesion = inject(SesionService);
  protected readonly textos = TEXTOS_VENTAS;
  protected readonly rutas = RUTAS;
  protected readonly permisos = PERMISOS;
  protected readonly resultado = signal<PaginaVentas | null>(null);
  protected readonly documento = signal<{ envio: Envio; tipo: TipoDocumentoVenta } | null>(null);
  protected readonly ocupada = signal(false);
  protected readonly filtrando = signal(false);
  protected readonly error = signal('');

  /** Carga la primera página del reporte al entrar a Ventas. */
  ngOnInit() {
    this.consultar();
  }

  /** Quita el filtro de guía y carga la página indicada o la última que se consultó. */
  protected consultar(pagina = this.paginaActual) {
    if (this.ocupada()) return;
    this.paginaActual = pagina;
    this.filtrando.set(false);
    this.coincidencia = undefined;
    this.ocupada.set(true);
    this.error.set('');
    this.ventas
      .consultar(pagina)
      .pipe(
        takeUntilDestroyed(this.destruir),
        finalize(() => this.ocupada.set(false)),
      )
      .subscribe({
        next: (pagina) => this.resultado.set(pagina),
        error: () => {
          this.resultado.set(null);
          this.error.set(this.textos.errorVentas);
        },
      });
  }

  /** Valida el número y busca una guía en todo el historial, incluso fuera de la página visible. */
  protected buscar(valor: string) {
    if (this.ocupada()) return;
    if (!valor) {
      this.consultar();
      return;
    }
    this.filtrando.set(true);
    this.resultado.set(null);
    this.coincidencia = undefined;
    const numero = Number(valor);
    if (
      !REPORTE_VENTAS.formatoGuia.test(valor) ||
      !Number.isSafeInteger(numero) ||
      numero < REPORTE_VENTAS.guiaInicial
    ) {
      this.error.set(this.textos.guiaInvalida);
      return;
    }
    this.conDetalle(numero, (envio) => {
      this.coincidencia = envio;
      this.resultado.set({
        pagina: 1,
        tamano: 1,
        totalRegistros: 1,
        ventas: [resumirEnvio(envio)],
      });
    });
  }

  /** Abre la vista previa de la guía o de la factura de la venta seleccionada. */
  protected abrir(numeroGuia: number, tipo: TipoDocumentoVenta) {
    this.conDetalle(numeroGuia, (envio) => this.documento.set({ envio, tipo }));
  }

  /** Reutiliza el detalle de la búsqueda o lo solicita a Admisión antes de mostrarlo. */
  private conDetalle(numeroGuia: number, mostrar: (envio: Envio) => void) {
    if (this.ocupada()) return;
    this.error.set('');
    if (this.coincidencia?.numeroGuia === numeroGuia) {
      mostrar(this.coincidencia);
      return;
    }
    this.ocupada.set(true);
    this.ventas
      .consultarEnvio(numeroGuia)
      .pipe(
        takeUntilDestroyed(this.destruir),
        finalize(() => this.ocupada.set(false)),
      )
      .subscribe({
        next: mostrar,
        error: (error: HttpErrorResponse) => {
          this.error.set(
            error.status === HttpStatusCode.NotFound
              ? this.textos.guiaNoEncontrada(numeroGuia)
              : this.textos.errorGuia,
          );
        },
      });
  }
}
