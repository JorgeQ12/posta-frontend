import { afterNextRender, DestroyRef, Directive, ElementRef, inject } from '@angular/core';

/** Abre el comprobante al confirmar la venta y lo cierra al retirar la vista. */
@Directive({ selector: 'dialog[appDialogoContenido]' })
export class DialogoContenidoDirective {
  constructor() {
    const dialogo = inject<ElementRef<HTMLDialogElement>>(ElementRef).nativeElement;
    const fin = inject(DestroyRef);
    afterNextRender(() => {
      dialogo.showModal();
      fin.onDestroy(() => dialogo.close());
    });
  }
}
