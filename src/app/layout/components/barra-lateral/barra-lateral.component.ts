import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { LucidePackage, LucideReceiptText, LucideTag, LucideLogOut } from '@lucide/angular';
import { finalize } from 'rxjs';

import { RUTAS } from '../../../config/rutas.config';
import { SesionService } from '../../../core/services/sesion.service';
import { MarcaComponent } from '../../../shared/components/marca/marca.component';

@Component({
  selector: 'app-barra-lateral',
  imports: [
    RouterLink,
    RouterLinkActive,
    LucidePackage,
    LucideReceiptText,
    LucideTag,
    LucideLogOut,
    MarcaComponent,
  ],
  templateUrl: './barra-lateral.component.html',
  styleUrl: './barra-lateral.component.css',
})
export class BarraLateralComponent {
  protected readonly rutas = RUTAS;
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
