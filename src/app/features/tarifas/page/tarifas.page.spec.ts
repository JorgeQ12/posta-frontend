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

  /** Acciona el botón principal en los modos de consulta y edición. */
  function accionPrincipal() {
    vista.querySelector<HTMLButtonElement>('footer .principal')!.click();
    pagina.detectChanges();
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
