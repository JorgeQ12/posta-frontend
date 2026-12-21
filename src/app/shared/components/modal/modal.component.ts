import {
  afterNextRender,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { LucideX } from '@lucide/angular';

@Component({
  selector: 'app-modal',
  imports: [LucideX],
  templateUrl: './modal.component.html',
  styleUrl: './modal.component.css',
})
export class ModalComponent {
  private static secuencia = 0;
  protected readonly identificador = `modal-${++ModalComponent.secuencia}`;
  readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');
  readonly bloqueado = input(false);
  readonly abrirAlIniciar = input(false);
  readonly personalizado = input(false);
  readonly clase = input('');
  readonly idDialogo = input<string>();
  readonly etiquetadoPor = input<string>();
  readonly descritoPor = input<string>();
  readonly cerrado = output<void>();

  /** Abre el diálogo después de renderizar su contenido cuando se crea bajo demanda. */
  constructor() {
    afterNextRender(() => {
      if (this.abrirAlIniciar()) this.abrir();
    });
  }

  /** Muestra el diálogo nativo y limita el foco a su contenido. */
  abrir() {
    const modal = this.dialogo().nativeElement;
    if (!modal.open) modal.showModal();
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
