import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';

import { RUTAS } from '../../../config/rutas.config';
import { SESION } from '../../../core/constants/sesion.constants';
import { SesionIncompletaError } from '../../../core/models/sesion.model';
import { SesionService } from '../../../core/services/sesion.service';
import { MarcaComponent } from '../../../shared/components/marca/marca.component';
import { FormularioIngresoComponent } from '../components/formulario-ingreso/formulario-ingreso.component';
import { ErrorIngreso } from '../constants/ingreso.constants';

@Component({
  selector: 'app-ingreso',
  imports: [MarcaComponent, FormularioIngresoComponent],
  templateUrl: './ingreso.page.html',
  styleUrl: './ingreso.page.css',
})
export class IngresoPage {
  private readonly sesiones = inject(SesionService);
  private readonly router = inject(Router);
  protected readonly enviando = signal(false);
  protected readonly error = signal<ErrorIngreso | null>(
    inject(ActivatedRoute).snapshot.queryParamMap.has(SESION.parametroExpirada)
      ? ErrorIngreso.Expirada
      : null,
  );

  /** Abre Nuevo envío cuando Seguridad confirma las credenciales. */
  protected ingresar({ usuario, clave }: { usuario: string; clave: string }) {
    if (this.enviando()) return;
    this.enviando.set(true);
    this.error.set(null);
    this.sesiones
      .iniciar(usuario, clave)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl(RUTAS.nuevoEnvio, { replaceUrl: true }),
        error: (error: unknown) => this.error.set(this.identificarError(error)),
      });
  }

  /** Distingue los rechazos de acceso de un fallo al recuperar la sesión. */
  private identificarError(error: unknown): ErrorIngreso {
    if (error instanceof SesionIncompletaError) return ErrorIngreso.SesionIncompleta;
    if (error instanceof HttpErrorResponse) {
      if (error.status === HttpStatusCode.Unauthorized) return ErrorIngreso.Credenciales;
      if (error.status === HttpStatusCode.Forbidden) return ErrorIngreso.Origen;
    }
    return ErrorIngreso.General;
  }
}
