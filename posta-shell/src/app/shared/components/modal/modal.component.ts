import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LucideX } from '@lucide/angular';
import { ICONOS } from '../../config/iconos.config';

/** Encapsula el diálogo nativo y respeta el bloqueo mientras hay una operación en curso. */
@Component({
  selector: 'app-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [LucideX],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export class ModalComponent {
  readonly bloqueado = input(false);
  readonly accion = input<string>();
  readonly aceptar = output<void>();
  readonly cerrado = output<void>();
  protected readonly iconos = ICONOS;
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  constructor() {
    afterRenderEffect((alSalir) => {
      const nodo = this.dialogo().nativeElement;
      if (!nodo.open) nodo.showModal();
      alSalir(() => nodo.close());
    });
  }

  protected alCancelar(evento: Event) {
    if (this.bloqueado()) evento.preventDefault();
  }

  protected cerrar() {
    if (!this.bloqueado()) this.dialogo().nativeElement.close();
  }
}
