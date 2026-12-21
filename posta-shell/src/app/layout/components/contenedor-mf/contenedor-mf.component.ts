import {
  ChangeDetectionStrategy,
  Component,
  afterRenderEffect,
  ElementRef,
  inject,
  input,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { EstadoMf } from '../../../core/microfrontends/ciclo-de-vida/enums/estado-mf.enum';
import { OrquestadorMfService } from '../../../core/microfrontends/ciclo-de-vida/services/orquestador-mf.service';
import type { DefinicionMf } from '../../../core/microfrontends/models/definicion-mf.model';
import { EstadoVacioComponent } from '../../../shared/components/estado-vacio/estado-vacio.component';

/** Coordina la raíz de una visita con la URL confirmada por el router y permite reintentar. */
@Component({
  selector: 'posta-contenedor-mf',
  templateUrl: './contenedor-mf.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EstadoVacioComponent],
  providers: [OrquestadorMfService],
  styleUrl: './contenedor-mf.component.css',
})
export class ContenedorMfComponent {
  readonly mf = input.required<DefinicionMf>();
  protected readonly estados = EstadoMf;
  protected readonly orquestador = inject(OrquestadorMfService);
  private readonly raiz = viewChild.required<ElementRef<HTMLElement>>('raiz');
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationEnd),
      map((evento) => evento.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  constructor() {
    afterRenderEffect(() => this.abrir());
  }

  /** Consulta el bloqueo de salida de la instancia que sigue montada. */
  puedeSalir() {
    return this.orquestador.puedeSalir();
  }

  /** La ruta y el reintento usan el mismo contenedor sin observar el estado interno del montaje. */
  protected abrir() {
    const url = this.url();
    const mf = this.mf();
    const elemento = this.raiz().nativeElement;
    untracked(() => this.orquestador.abrir(elemento, mf, url));
  }
}
