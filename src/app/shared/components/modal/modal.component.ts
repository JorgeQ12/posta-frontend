import { afterRenderEffect, Component, ElementRef, input, output, viewChild } from '@angular/core';
import { LucideX } from '@lucide/angular';
import { ICONOS } from '../../config/iconos.config';

@Component({
  selector: 'app-modal',
  imports: [LucideX],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export class ModalComponent {
  protected readonly iconos = ICONOS;
  private static secuencia = 0;
  protected readonly identificador = `modal-${++ModalComponent.secuencia}`;
  readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');
  readonly visible = input(true);
  readonly bloqueado = input(false);
  readonly accion = input<string>();
  readonly aceptar = output<void>();
  readonly personalizado = input(false);
  readonly clase = input('');
  readonly idDialogo = input<string>();
  readonly etiquetadoPor = input<string>();
  readonly descritoPor = input<string>();
  readonly cerrado = output<void>();

  /** Al ocultar el diálogo, devuelve el foco al elemento que lo tenía antes de abrirlo. */
  constructor() {
    afterRenderEffect((limpiar) => {
      if (!this.visible()) return;
      const dialogo = this.dialogo().nativeElement;
      dialogo.showModal();
      limpiar(() => dialogo.close());
    });
  }

  /** Cierra el diálogo salvo que la operación en curso requiera mantenerlo abierto. */
  cerrar() {
    if (!this.bloqueado()) this.dialogo().nativeElement.close();
  }

  /** Impide el cierre nativo con Escape mientras se completa una petición. */
  protected alCancelar(evento: Event) {
    if (this.bloqueado()) evento.preventDefault();
  }
}
