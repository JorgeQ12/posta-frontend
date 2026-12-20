import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SesionService } from '../../../core/services/sesion.service';
import { ENDPOINTS_VENTAS } from '../config/ventas.endpoints';
import { VentasPage } from './ventas.page';

describe('Ventas', () => {
  let pagina: ComponentFixture<VentasPage>;
  let http: HttpTestingController;
  let vista: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [VentasPage],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: SesionService, useValue: { tienePermiso: () => true } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    pagina = TestBed.createComponent(VentasPage);
    pagina.detectChanges();
    vista = pagina.nativeElement;
  });

  afterEach(() => http.verify());

  function buscar(guia: string) {
    vista.querySelector('input')!.value = guia;
    vista.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    pagina.detectChanges();
  }

  it('consulta cada página en el servidor y limita la navegación al último registro', () => {
    const venta = {
      numeroGuia: 1000007,
      fechaCreacion: '2026-12-20T12:00:00Z',
      origen: { ciudad: 'Bogotá', direccion: 'Calle 11' },
      destino: { ciudad: 'Tunja', direccion: 'Calle 12' },
      peso: 4,
      valorDeclarado: 80000,
    };
    const ventas = Array.from({ length: 6 }, (_, indice) => ({
      ...venta,
      numeroGuia: 1000007 - indice,
    }));
    http.expectOne(ENDPOINTS_VENTAS.ventas + '?pagina=1&tamano=6').flush({
      pagina: 1,
      tamano: 6,
      totalRegistros: 7,
      ventas,
    });
    pagina.detectChanges();
    const siguiente = vista.querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')!;
    siguiente.click();
    http.expectOne(ENDPOINTS_VENTAS.ventas + '?pagina=2&tamano=6').flush({
      pagina: 2,
      tamano: 6,
      totalRegistros: 7,
      ventas: [{ ...venta, numeroGuia: 1000001 }],
    });
    pagina.detectChanges();
    expect(vista.querySelector('tbody')?.textContent).toContain('1000001');
    expect(siguiente.disabled).toBe(true);
  });

  it('busca una guía fuera de la página y usa las direcciones originales sin recotizar', () => {
    http.expectOne(ENDPOINTS_VENTAS.ventas + '?pagina=1&tamano=6').flush({
      pagina: 1,
      tamano: 6,
      totalRegistros: 0,
      ventas: [],
    });
    buscar('1000001');
    http.expectOne(ENDPOINTS_VENTAS.detalleEnvio(1000001)).flush({
      numeroGuia: 1000001,
      fechaCreacion: '2026-12-20T12:00:00Z',
      remitente: { nombreCiudad: 'Bogotá', direccion: 'Calle 15' },
      destinatario: { nombreCiudad: 'Cali', direccion: 'Carrera 33' },
      paquete: { peso: 4, valorDeclarado: 80000 },
    });
    pagina.detectChanges();
    const fila = vista.querySelector('tbody')!.textContent;
    expect(fila).toContain('Calle 15');
    expect(fila).toContain('Carrera 33');
  });

  it('rechaza los caracteres inválidos antes de consultar la API', () => {
    http.expectOne(ENDPOINTS_VENTAS.ventas + '?pagina=1&tamano=6').flush({
      pagina: 1,
      tamano: 6,
      totalRegistros: 0,
      ventas: [],
    });
    buscar('100000X');
    expect(vista.querySelector('[role="alert"]')?.textContent).toContain('número de guía válido');
  });
});
