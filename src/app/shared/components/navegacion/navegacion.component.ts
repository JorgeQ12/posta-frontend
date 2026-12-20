import { NAVEGACION } from '../../constants/navegacion.constants';
import { RUTAS } from '../../../config/rutas.config';
import { PERMISOS } from '../../../core/constants/permisos.constants';
import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LucidePackage, LucideReceiptText, LucideTag, LucideLogOut } from '@lucide/angular';
import { finalize } from 'rxjs';
import { SesionService } from '../../../core/services/sesion.service';
import { MarcaComponent } from '../marca/marca.component';

@Component({
  selector: 'app-navegacion',
  imports: [
    RouterLink,
    RouterLinkActive,
    LucidePackage,
    LucideReceiptText,
    LucideTag,
    LucideLogOut,
    MarcaComponent,
  ],
  templateUrl: './navegacion.component.html',
  styleUrl: './navegacion.component.css',
})
export class NavegacionComponent {
  protected readonly textos = NAVEGACION;
  protected readonly rutas = RUTAS;
  protected readonly permisos = PERMISOS;
  protected readonly sesiones = inject(SesionService);
  protected readonly saliendo = signal(false);
  protected readonly error = signal(false);
  private readonly router = inject(Router);
  /** Obtiene las dos letras que identifican a la persona en la barra de navegación. */
  protected readonly iniciales = computed(() =>
    this.sesiones.sesion()?.usuario.slice(0, 2).toUpperCase(),
  );

  /** Cierra la sesión una sola vez y mantiene el diálogo abierto si falla. */
  protected salir() {
    if (this.saliendo()) return;
    this.saliendo.set(true);
    this.error.set(false);
    this.sesiones
      .cerrar()
      .pipe(finalize(() => this.saliendo.set(false)))
      .subscribe({
        next: () => void this.router.navigateByUrl(RUTAS.ingreso, { replaceUrl: true }),
        error: () => this.error.set(true),
      });
  }
}
