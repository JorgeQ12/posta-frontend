import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { PARAMETRO_SESION_EXPIRADA, RUTAS } from '../../../config/rutas.config';
import { type Credenciales, SesionIncompletaError } from '../../../core/models/sesion.model';
import { SesionService } from '../../../core/services/sesion.service';
import { ModalService } from '../../../shared/components/modal/services/modal.service';
import { FormularioIngresoComponent } from '../components/formulario-ingreso/formulario-ingreso.component';
import { ErrorIngreso } from '../enums/error-ingreso.enum';

@Component({
  selector: 'app-ingreso',
  imports: [FormularioIngresoComponent],
  templateUrl: './ingreso.page.html',
  styleUrl: './ingreso.page.css',
})
export class IngresoPage {
  private readonly sesiones = inject(SesionService);
  private readonly modales = inject(ModalService);
  private readonly router = inject(Router);
  private readonly destruir = inject(DestroyRef);
  protected readonly enviando = signal(false);
  protected readonly error = signal<ErrorIngreso | null>(
    inject(ActivatedRoute).snapshot.queryParamMap.has(PARAMETRO_SESION_EXPIRADA)
      ? ErrorIngreso.Expirada
      : null,
  );

  /** Abre Nuevo envío cuando Seguridad confirma las credenciales. */
  protected ingresar(credenciales: Credenciales) {
    if (this.enviando()) return;
    this.enviando.set(true);
    this.error.set(null);
    this.sesiones
      .iniciar(credenciales)
      .pipe(
        takeUntilDestroyed(this.destruir),
        finalize(() => this.enviando.set(false)),
      )
      .subscribe({
        next: () => void this.router.navigateByUrl(RUTAS.nuevoEnvio, { replaceUrl: true }),
        error: (error: unknown) => this.error.set(this.identificarError(error)),
      });
  }

  /** Evita repetir el aviso de conexión o servicio que ya muestra el modal global. */
  private identificarError(error: unknown): ErrorIngreso | null {
    if (this.modales.error()) return null;
    if (error instanceof SesionIncompletaError) return ErrorIngreso.SesionIncompleta;
    if (error instanceof HttpErrorResponse) {
      if (error.status === HttpStatusCode.Unauthorized) return ErrorIngreso.Credenciales;
      if (error.status === HttpStatusCode.Forbidden) return ErrorIngreso.Origen;
    }
    return ErrorIngreso.General;
  }
}
