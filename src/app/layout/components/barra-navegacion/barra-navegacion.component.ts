import {
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideChevronDown,
  LucidePackage,
  LucideReceiptText,
  LucideTag,
  LucideLogOut,
} from '@lucide/angular';
import { finalize } from 'rxjs';

import { RUTAS } from '../../../config/rutas.config';
import { SesionService } from '../../../core/services/sesion.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ModalService } from '../../../shared/components/modal/services/modal.service';
import { ICONOS } from '../../../shared/config/iconos.config';

@Component({
  selector: 'app-barra-navegacion',
  imports: [
    RouterLink,
    RouterLinkActive,
    LucidePackage,
    LucideReceiptText,
    LucideTag,
    LucideLogOut,
    LucideChevronDown,
    ModalComponent,
  ],
  host: {
    '(document:click)': 'cerrarPerfil($event)',
    '(document:keydown.escape)': 'cerrarPerfil()',
  },
  templateUrl: './barra-navegacion.component.html',
  styleUrl: './barra-navegacion.component.css',
})
export class BarraNavegacionComponent {
  protected readonly iconos = ICONOS;
  protected readonly modales = inject(ModalService);
  protected readonly rutas = RUTAS;
  protected readonly sesiones = inject(SesionService);
  protected readonly saliendo = signal(false);
  protected readonly error = signal(false);
  private readonly router = inject(Router);
  private readonly destruir = inject(DestroyRef);
  private readonly perfil = viewChild<ElementRef<HTMLDetailsElement>>('perfil');

  /** Cierra el menú al pulsar fuera de la cuenta o al usar Escape. */
  protected cerrarPerfil(evento?: Event) {
    const perfil = this.perfil()?.nativeElement;
    if (!perfil?.open || (evento?.target instanceof Node && perfil.contains(evento.target))) return;
    perfil.open = false;
    if (!evento) perfil.querySelector('summary')?.focus();
  }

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
      .pipe(
        takeUntilDestroyed(this.destruir),
        finalize(() => this.saliendo.set(false)),
      )
      .subscribe({
        next: () => {
          this.modales.cerrar();
          void this.router.navigateByUrl(RUTAS.ingreso, { replaceUrl: true });
        },
        error: () => this.error.set(true),
      });
  }
}
