import { INGRESO } from '../constants/ingreso.constants';
import { RUTAS } from '../../../config/rutas.config';
import { ERRORES, SESION } from '../../../core/constants/sesion.constants';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { SesionService } from '../../../core/services/sesion.service';
import { MarcaComponent } from '../../../shared/components/marca/marca.component';
import { FormularioIngresoComponent } from '../components/formulario-ingreso/formulario-ingreso.component';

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
  protected readonly mensaje = signal(
    inject(ActivatedRoute).snapshot.queryParamMap.has(SESION.parametroExpirada)
      ? INGRESO.expirada
      : '',
  );

  /** Inicia sesión y abre Nuevo envío si el servidor acepta las credenciales. */
  protected ingresar({ usuario, clave }: { usuario: string; clave: string }) {
    if (this.enviando()) return;
    this.enviando.set(true);
    this.mensaje.set('');
    this.sesiones
      .iniciar(usuario, clave)
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl(RUTAS.nuevoEnvio, { replaceUrl: true }),
        error: (error: unknown) => {
          if (!(error instanceof HttpErrorResponse))
            this.mensaje.set(
              error instanceof Error && error.message === ERRORES.sesionIncompleta
                ? ERRORES.sesionIncompleta
                : INGRESO.fallo,
            );
          else if (error.status === 401) this.mensaje.set(INGRESO.credenciales);
          else if (error.status === 403) this.mensaje.set(INGRESO.origen);
          else this.mensaje.set(INGRESO.fallo);
        },
      });
  }
}
