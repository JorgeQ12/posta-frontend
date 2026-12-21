import { NgTemplateOutlet } from '@angular/common';
import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, DestroyRef, type OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  type AbstractControl,
  FormControl,
  ReactiveFormsModule,
  type ValidationErrors,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucidePlus, LucideSearch } from '@lucide/angular';
import { finalize, type Subscription, switchMap, timer } from 'rxjs';

import { RUTAS } from '../../../config/rutas.config';
import { EstadoVacioComponent } from '../../../shared/components/estado-vacio/estado-vacio.component';
import { VistaDocumentoComponent } from '../../../shared/components/vista-documento/vista-documento.component';
import type { TipoDocumentoVenta } from '../../../shared/components/vista-documento/enums/tipo-documento-venta.enum';
import { ICONOS } from '../../../shared/config/iconos.config';
import {
  ContenedorCampoDirective,
  ValidacionCampoDirective,
} from '../../../shared/directives/validacion-campo/validacion-campo.directive';
import type { Envio } from '../../../shared/models/detalle-envio.model';
import { ListadoVentasComponent } from '../components/listado-ventas/listado-ventas.component';
import { REPORTE_VENTAS } from '../constants/ventas.constants';
import { ErrorVentas } from '../enums/error-ventas.enum';
import { type PaginaVentas, resumirEnvio } from '../models/venta.model';
import { VentasService } from '../services/ventas.service';

/** Ordena guías sin ceros iniciales por longitud y, a igual longitud, por sus dígitos. */
function compararGuias(a: string, b: string) {
  return a.length - b.length || a.localeCompare(b);
}

/** Permite vaciar el filtro y valida su formato y el tope del consecutivo. */
function validarGuia({ value }: AbstractControl<string>): ValidationErrors | null {
  if (!value) return null;
  if (!REPORTE_VENTAS.formatoGuia.test(value)) return { guiaInvalida: true };
  return compararGuias(value, REPORTE_VENTAS.guiaMaxima) > 0 ? { max: true } : null;
}

@Component({
  selector: 'app-ventas',
  imports: [
    NgTemplateOutlet,
    ReactiveFormsModule,
    RouterLink,
    ContenedorCampoDirective,
    ValidacionCampoDirective,
    EstadoVacioComponent,
    LucidePlus,
    LucideSearch,
    ListadoVentasComponent,
    VistaDocumentoComponent,
  ],
  templateUrl: './ventas.page.html',
  styleUrl: './ventas.page.css',
})
export class VentasPage implements OnInit {
  protected readonly iconos = ICONOS;
  private readonly ventas = inject(VentasService);
  private readonly destruir = inject(DestroyRef);
  private paginaActual: number = REPORTE_VENTAS.paginaInicial;
  private coincidencia?: Envio;
  private solicitud?: Subscription;

  protected readonly minimoPrefijo = REPORTE_VENTAS.minimoPrefijo;
  protected readonly rutas = RUTAS;
  protected readonly resultado = signal<PaginaVentas | null>(null);
  protected readonly documento = signal<{ envio: Envio; tipo: TipoDocumentoVenta } | null>(null);
  protected readonly ocupada = signal(false);
  protected readonly prefijo = new FormControl('', { nonNullable: true, validators: validarGuia });
  protected readonly ErrorVentas = ErrorVentas;
  protected readonly error = signal<{ tipo: ErrorVentas; numeroGuia?: string } | null>(null);

  /** Muestra la ayuda de búsqueda mientras faltan dígitos para consultar las ventas. */
  protected get prefijoIncompleto() {
    const { valid, value } = this.prefijo;
    return valid && value.length > 0 && value.length < this.minimoPrefijo;
  }

  /** Carga el reporte y actualiza la búsqueda mientras cambia el filtro. */
  ngOnInit() {
    this.prefijo.valueChanges
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe(() => this.buscar());
    this.consultar();
  }

  /** Conserva el filtro en la paginación y al reintentar una consulta fallida. */
  protected consultar(pagina = this.paginaActual, esperar = false) {
    this.solicitud?.unsubscribe();
    this.paginaActual = pagina;
    this.coincidencia = undefined;
    this.ocupada.set(true);
    this.error.set(null);
    const consulta = this.ventas.consultar(pagina, this.prefijo.value);
    const solicitud = esperar
      ? timer(REPORTE_VENTAS.esperaBusquedaMs).pipe(switchMap(() => consulta))
      : consulta;
    this.solicitud = solicitud
      .pipe(
        takeUntilDestroyed(this.destruir),
        finalize(() => this.ocupada.set(false)),
      )
      .subscribe({
        next: (pagina) => this.resultado.set(pagina),
        error: () => {
          this.resultado.set(null);
          this.error.set({ tipo: ErrorVentas.Reporte });
        },
      });
  }

  /** Evita búsquedas parciales al escribir o pegar una guía con caracteres ajenos al número. */
  protected validarEntrada(evento: InputEvent | ClipboardEvent) {
    const texto = 'clipboardData' in evento ? evento.clipboardData?.getData('text') : evento.data;
    if (texto && /\D/.test(texto)) evento.preventDefault();
  }

  /** Confirma el texto visible aunque el navegador no haya emitido el último evento de entrada. */
  protected confirmar(valor: string) {
    this.prefijo.markAsTouched();
    if (valor !== this.prefijo.value) {
      this.prefijo.setValue(valor);
      if (!valor) return;
    }
    this.buscar(true);
  }

  /** Cancela la consulta anterior y busca por prefijo o por número completo al confirmar. */
  private buscar(confirmar = false) {
    const valor = this.prefijo.value;
    this.resultado.set(null);
    if (this.prefijo.invalid || this.prefijoIncompleto) {
      this.solicitud?.unsubscribe();
      this.coincidencia = undefined;
      this.error.set(null);
      return;
    }
    if (!confirmar || compararGuias(valor, REPORTE_VENTAS.guiaInicial) < 0) {
      this.consultar(REPORTE_VENTAS.paginaInicial, !!valor && !confirmar);
      return;
    }
    this.solicitud?.unsubscribe();
    this.conDetalle(valor, (envio) => {
      this.coincidencia = envio;
      this.resultado.set({
        pagina: REPORTE_VENTAS.paginaInicial,
        tamano: 1,
        totalRegistros: 1,
        ventas: [resumirEnvio(envio)],
      });
    });
  }

  /** Retira el filtro, recupera la primera página y devuelve el foco al buscador. */
  protected verTodas(campo: HTMLInputElement) {
    this.prefijo.reset();
    campo.focus();
  }

  /** Abre la vista previa de la guía o de la factura de la venta seleccionada. */
  protected abrir(numeroGuia: string, tipo: TipoDocumentoVenta) {
    this.conDetalle(numeroGuia, (envio) => this.documento.set({ envio, tipo }));
  }

  /** Reutiliza el detalle de la búsqueda o lo solicita a Admisión antes de mostrarlo. */
  private conDetalle(numeroGuia: string, mostrar: (envio: Envio) => void) {
    if (this.ocupada()) return;
    this.error.set(null);
    if (this.coincidencia?.numeroGuia === numeroGuia) {
      mostrar(this.coincidencia);
      return;
    }
    this.ocupada.set(true);
    this.solicitud = this.ventas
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
              ? { tipo: ErrorVentas.GuiaNoEncontrada, numeroGuia }
              : { tipo: ErrorVentas.ConsultaGuia },
          );
        },
      });
  }
}
