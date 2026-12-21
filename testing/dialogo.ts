/** Reproduce la apertura y el evento de cierre de los diálogos que jsdom aún no implementa. */
export function habilitarDialogos() {
  const prototipo = HTMLDialogElement.prototype;
  if (typeof prototipo.showModal === 'function') return;

  beforeAll(() => {
    prototipo.showModal = function () {
      this.open = true;
    };
    prototipo.close = function () {
      if (!this.open) return;
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  afterAll(() => {
    Reflect.deleteProperty(prototipo, 'showModal');
    Reflect.deleteProperty(prototipo, 'close');
  });
}
