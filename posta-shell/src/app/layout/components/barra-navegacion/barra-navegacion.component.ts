import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideChevronDown,
  LucideDynamicIcon,
  LucideLogOut,
  LucidePackage,
  LucideReceiptText,
  LucideTag,
} from '@lucide/angular';
import { RUTAS } from '../../../core/config/rutas.config';
import { SesionService } from '../../../core/autenticacion/services/sesion.service';
import { PROTEGIDOS } from '../../../core/microfrontends/catalogo/config/catalogo-mf.config';
import { ModalService } from '../../../core/modales/services/modal.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { ICONOS } from '../../../shared/config/iconos.config';

/** Presenta la cuenta y solicita confirmación antes de cerrar la sesión. */
@Component({
  selector: 'app-barra-navegacion',
  templateUrl: './barra-navegacion.component.html',
  styleUrl: './barra-navegacion.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RouterLinkActive,
    LucideChevronDown,
    LucideLogOut,
    LucideDynamicIcon,
    ModalComponent,
  ],
  host: {
    '(document:click)': 'cerrarPerfil($event)',
    '(document:keydown.escape)': 'cerrarPerfil()',
  },
})
export class BarraNavegacionComponent {
  private readonly perfil = viewChild<ElementRef<HTMLDetailsElement>>('perfil');
  protected readonly sesiones = inject(SesionService);
  protected readonly modales = inject(ModalService);
  protected readonly iniciales = computed(() =>
    this.sesiones.sesion()?.usuario.substring(0, 2).toUpperCase(),
  );
  protected readonly menu = PROTEGIDOS;
  protected readonly iconosMenu = {
    [RUTAS.nuevoEnvio]: LucidePackage,
    [RUTAS.ventas]: LucideReceiptText,
    [RUTAS.tarifas]: LucideTag,
  };
  protected readonly iconos = ICONOS;
  protected readonly saliendo = signal(false);
  protected readonly error = signal(false);

  protected cerrarPerfil(evento?: MouseEvent) {
    const nodo = this.perfil()?.nativeElement;
    if (!nodo?.open) return;
    if (evento?.target instanceof Node && nodo.contains(evento.target)) return;
    nodo.open = false;
    if (!evento) nodo.querySelector('summary')?.focus();
  }

  protected async salir() {
    if (this.saliendo()) return;
    this.saliendo.set(true);
    this.error.set(false);
    try {
      await this.sesiones.cerrar();
    } catch {
      this.error.set(true);
    } finally {
      this.saliendo.set(false);
    }
  }
}
