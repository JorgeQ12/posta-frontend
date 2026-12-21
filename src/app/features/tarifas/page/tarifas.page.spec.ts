import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { ENDPOINTS_TARIFAS } from '../config/tarifas.endpoints';
import type { Tarifa } from '../models/tarifa.model';
import { TarifasService } from '../services/tarifas.service';
import { TarifasPage } from './tarifas.page';

describe('Edición de tarifas', () => {
  const url = ENDPOINTS_TARIFAS.vigente;
  const vigente: Tarifa = {
    idTarifa: 1,
    precioBase: 45000,
    kilosBase: 5,
    precioKiloExtra: 1000,
    volumenMaximo: 1,
    valorMaximo: 2000000,
    porcentajeIva: 0.19,
    recargos: [
      { desde: 0, hasta: 500000, tasa: 0.01 },
      { desde: 500000, hasta: 2000000, tasa: 0.03 },
    ],
  };
  let pagina: ComponentFixture<TarifasPage>;
  let vista: HTMLElement;
  let http: HttpTestingController;

  // jsdom permite enfocar el nuevo límite, pero no implementa el desplazamiento visual.
  const sinDesplazamiento = !HTMLElement.prototype.scrollIntoView;
  beforeAll(() => {
    if (sinDesplazamiento) HTMLElement.prototype.scrollIntoView = () => {};
  });
  afterAll(() => {
    if (sinDesplazamiento) Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    pagina = TestBed.createComponent(TarifasPage);
    vista = pagina.nativeElement;
    http = TestBed.inject(HttpTestingController);
    pagina.detectChanges();
  });

  afterEach(() => http.verify());

  /** Pulsa el botón elegido y actualiza los campos que dependen de la acción. */
  function pulsar(selector: string) {
    vista.querySelector<HTMLButtonElement>(selector)!.click();
    pagina.detectChanges();
  }

  /** Edita, guarda o recarga según el estado mostrado en el pie de la página. */
  function accionPrincipal() {
    pulsar('footer .principal');
  }

  /** Escribe un importe o un porcentaje usando la misma directiva que el operador. */
  function escribir(selector: string, valor: string) {
    const campo = vista.querySelector<HTMLInputElement>(selector)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    pagina.detectChanges();
  }

  /** Carga la tarifa del servidor y activa la edición. */
  function editar() {
    http.expectOne({ method: 'GET', url }).flush(vigente);
    pagina.detectChanges();
    accionPrincipal();
  }

  it('divide el último rango y guarda los límites y recargos sin dejar huecos', () => {
    editar();
    pulsar('.agregar');
    expect(vista.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(vista.querySelector<HTMLInputElement>('#tasa-1')?.value).toBe('3');
    escribir('#hasta-1', '900.000');
    escribir('#tasa-1', '2,25');
    escribir('#valor-maximo', '2.500.000');
    accionPrincipal();
    const solicitud = http.expectOne({ method: 'PUT', url });
    expect(solicitud.request.body.recargos).toEqual([
      { desde: 0, hasta: 500000, tasa: 0.01 },
      { desde: 500000, hasta: 900000, tasa: 0.0225 },
      { desde: 900000, hasta: 2500000, tasa: 0.03 },
    ]);
    solicitud.flush({ ...solicitud.request.body, idTarifa: 2 });
  });

  it('fusiona rangos al eliminar un límite y conserva el tope del último', () => {
    editar();
    pulsar('[aria-label="Eliminar rango 1"]');
    expect(vista.querySelectorAll('tbody tr')).toHaveLength(1);
    expect(vista.querySelector('tbody button')).toBeNull();
    accionPrincipal();
    const solicitud = http.expectOne({ method: 'PUT', url });
    expect(solicitud.request.body.recargos).toEqual([{ desde: 0, hasta: 2000000, tasa: 0.03 }]);
    solicitud.flush({ ...solicitud.request.body, idTarifa: 2 });
  });

  it('impide cruzar dos topes y acepta un rango de un solo peso tras corregirlo', () => {
    editar();
    pulsar('.agregar');
    escribir('#hasta-1', '500.000');
    accionPrincipal();
    http.expectNone({ method: 'PUT', url });
    expect(vista.querySelector('#hasta-1')?.getAttribute('aria-invalid')).toBe('true');
    expect(vista.textContent).toContain('Mínimo');
    escribir('#hasta-1', '500.001');
    expect(vista.querySelector('#hasta-1')?.hasAttribute('aria-invalid')).toBe(false);
    accionPrincipal();
    const solicitud = http.expectOne({ method: 'PUT', url });
    expect(solicitud.request.body.recargos[1]).toMatchObject({ desde: 500000, hasta: 500001 });
    solicitud.flush({ ...solicitud.request.body, idTarifa: 2 });
  });

  it('evita dividir el rango de un peso y vuelve a permitirlo al aumentar el máximo', () => {
    editar();
    escribir('#valor-maximo', '500.001');
    pulsar('.agregar');
    expect(vista.querySelectorAll('tbody tr')).toHaveLength(2);
    expect(vista.textContent).toContain('Aumenta el máximo');
    escribir('#valor-maximo', '500.002');
    pulsar('.agregar');
    expect(vista.querySelectorAll('tbody tr')).toHaveLength(3);
    expect(vista.textContent).not.toContain('Aumenta el máximo');
  });

  it('señala los límites y porcentajes inválidos y permite cancelar sin publicar cambios', () => {
    editar();
    escribir('#valor-maximo', '500.000');
    escribir('#iva', '101');
    expect(vista.querySelector('#hasta-0')?.getAttribute('aria-invalid')).toBe('true');
    expect(vista.querySelector('#valor-maximo')?.getAttribute('aria-invalid')).toBe('true');
    expect(vista.querySelector('#iva')?.getAttribute('aria-invalid')).toBe('true');
    escribir('#precio-base', '0');
    escribir('#tasa-0', '');
    accionPrincipal();
    expect(vista.textContent).toContain('Corrige los campos');
    expect(vista.textContent).toContain('Ingresa el recargo');
    expect(vista.querySelector('#precio-base')?.getAttribute('aria-invalid')).toBe('true');
    pulsar('footer .cancelar');
    accionPrincipal();
    expect(vista.querySelector<HTMLInputElement>('#iva')?.value).toBe('19');
    expect(vista.querySelector<HTMLInputElement>('#tasa-0')?.value).toBe('1');
    http.expectNone({ method: 'PUT', url });
  });

  it.each([
    [403, 'No tienes acceso para consultar la tarifa'],
    [503, 'No se pudieron cargar las tarifas'],
  ] as const)('recupera la consulta inicial tras un error %s', (status, mensaje) => {
    http.expectOne({ method: 'GET', url }).flush(null, { status, statusText: 'Error' });
    pagina.detectChanges();
    expect(vista.querySelector('[role="alert"]')?.textContent).toContain(mensaje);
    expect(vista.querySelector('footer')).toBeNull();
    pulsar('.estado button');
    editar();
    expect(vista.querySelector<HTMLInputElement>('#iva')?.value).toBe('19');
  });

  it('vuelve a la tarifa original si el servidor deniega la escritura', () => {
    editar();
    escribir('#iva', '16');
    accionPrincipal();
    http.expectOne({ method: 'PUT', url }).flush(null, { status: 403, statusText: 'Forbidden' });
    pagina.detectChanges();
    expect(vista.textContent).toContain('No tienes autorización');
    expect(vista.querySelector<HTMLFieldSetElement>('fieldset')?.disabled).toBe(true);
    expect(vista.querySelector('button[type="submit"]')).toBeNull();
    pulsar('footer .cancelar');
    expect(vista.querySelector('h1')?.textContent).toBe('Tarifas');
    expect(vista.querySelector('[role="alert"]')).toBeNull();
    expect(vista.querySelector('[role="status"]')).toBeNull();
  });

  it.each([
    [422, 'Revisa los valores y los límites'],
    [500, 'No se pudo guardar la tarifa'],
  ] as const)(
    'mantiene el borrador al fallar el guardado con %s y permite corregirlo',
    (status, mensaje) => {
      editar();
      escribir('#kilos-base', '8');
      accionPrincipal();
      http.expectOne({ method: 'PUT', url }).flush(null, { status, statusText: 'Error' });
      pagina.detectChanges();
      expect(vista.textContent).toContain(mensaje);
      expect(vista.querySelector<HTMLInputElement>('#kilos-base')?.value).toBe('8');
      escribir('#kilos-base', '7');
      accionPrincipal();
      const reintento = http.expectOne({ method: 'PUT', url });
      expect(reintento.request.body).toMatchObject({ idTarifa: 1, kilosBase: 7 });
      reintento.flush({ ...reintento.request.body, idTarifa: 2 });
      pagina.detectChanges();
      expect(vista.querySelector('[role="status"]')?.textContent).toContain('Tarifa guardada');
    },
  );

  it('envía porcentajes como fracciones y comunica únicamente la versión confirmada', () => {
    editar();
    const cambios: Tarifa[] = [];
    TestBed.inject(TarifasService).cambios$.subscribe((tarifa) => cambios.push(tarifa));
    escribir('#precio-base', '47.500');
    escribir('#iva', '18,5');
    escribir('#hasta-0', '600.000');
    escribir('#tasa-1', '2,5');
    accionPrincipal();
    const solicitud = http.expectOne({ method: 'PUT', url });
    const tarifa = {
      ...vigente,
      precioBase: 47500,
      porcentajeIva: 0.185,
      recargos: [
        { desde: 0, hasta: 600000, tasa: 0.01 },
        { desde: 600000, hasta: 2000000, tasa: 0.025 },
      ],
    };
    expect(solicitud.request.body).toEqual(tarifa);
    expect(cambios).toEqual([]);
    const confirmada = { ...tarifa, idTarifa: 2 };
    solicitud.flush(confirmada);
    pagina.detectChanges();
    expect(cambios).toEqual([confirmada]);
    expect(vista.querySelector('[role="status"]')?.textContent).toContain('Tarifa guardada');
  });

  it('conserva la edición ante un conflicto y pide la versión vigente al recargar', () => {
    editar();
    escribir('#iva', '17');
    accionPrincipal();
    http.expectOne({ method: 'PUT', url }).flush(null, { status: 409, statusText: 'Conflict' });
    pagina.detectChanges();
    expect(vista.querySelector<HTMLInputElement>('#iva')?.value).toBe('17');
    expect(vista.querySelector('[role="alert"]')?.textContent).toContain('La tarifa cambió');
    accionPrincipal();
    http.expectOne({ method: 'GET', url }).flush({ ...vigente, idTarifa: 2, porcentajeIva: 0.16 });
    pagina.detectChanges();
    accionPrincipal();
    expect(vista.querySelector<HTMLInputElement>('#iva')?.value).toBe('16');
  });

  it('cancela la lectura pendiente al recibir una versión más reciente', () => {
    const lectura = http.expectOne({ method: 'GET', url });
    TestBed.inject(TarifasService).guardar(vigente).subscribe();
    http.expectOne({ method: 'PUT', url }).flush({ ...vigente, idTarifa: 2, porcentajeIva: 0.15 });
    pagina.detectChanges();
    expect(lectura.cancelled).toBe(true);
    accionPrincipal();
    expect(vista.querySelector<HTMLInputElement>('#iva')?.value).toBe('15');
  });
});
