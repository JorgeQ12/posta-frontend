/** Simula las operaciones del diálogo que faltan en jsdom, solo para esta instancia. */
export function prepararDialogo(raiz: ParentNode): HTMLDialogElement {
  const dialogo = raiz.querySelector('dialog')!;
  Object.assign(dialogo, {
    showModal() {
      dialogo.open = true;
    },
    close() {
      if (!dialogo.open) return;
      dialogo.open = false;
      dialogo.dispatchEvent(new Event('close'));
    },
  });
  return dialogo;
}
