import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ENDPOINTS_VENTAS } from '../config/ventas.endpoints';
import { VentasPage } from './ventas.page';

describe('Ventas', () => {
  let pagina: ComponentFixture<VentasPage>;
  let http: HttpTestingController;
  let vista: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [VentasPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    pagina = TestBed.createComponent(VentasPage);
    pagina.detectChanges();
    vista = pagina.nativeElement;
  });

  afterEach(() => http.verify());

  const venta = {
    numeroGuia: '1000007',
    fechaCreacion: '2026-12-20T12:00:00Z',
    origen: { ciudad: 'Bogotá', direccion: 'Calle 11' },
    destino: { ciudad: 'Tunja', direccion: 'Calle 12' },
    peso: 4,
    valorDeclarado: 80000,
  };

  /** Muestra el buscador con al menos una venta registrada en el historial. */
  function cargarHistorial() {
    http.expectOne(ENDPOINTS_VENTAS.ventas + '?pagina=1&tamano=6').flush({
      pagina: 1,
      tamano: 6,
      totalRegistros: 1,
      ventas: [venta],
    });
    pagina.detectChanges();
  }

  /** Confirma el número completo de la guía desde el formulario. */
  function buscar(guia: string) {
    vista.querySelector('input')!.value = guia;
    vista.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    pagina.detectChanges();
  }

  it('consulta cada página en el servidor y limita la navegación al último registro', () => {
    const ventas = ['1000007', '1000006', '1000005', '1000004', '1000003', '1000002'].map(
      (numeroGuia) => ({ ...venta, numeroGuia }),
    );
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
      ventas: [{ ...venta, numeroGuia: '1000001' }],
    });
    pagina.detectChanges();
    expect(vista.querySelector('tbody')?.textContent).toContain('1000001');
    expect(siguiente.disabled).toBe(true);
  });

  it('conserva todos los dígitos y las direcciones originales al consultar una guía', () => {
    cargarHistorial();
    const numeroGuia = '9007199254740993';
    buscar(numeroGuia);
    http.expectOne(ENDPOINTS_VENTAS.detalleEnvio(numeroGuia)).flush({
      numeroGuia,
      fechaCreacion: '2026-12-20T12:00:00Z',
      remitente: { nombreCiudad: 'Bogotá', direccion: 'Calle 15' },
      destinatario: { nombreCiudad: 'Cali', direccion: 'Carrera 33' },
      paquete: { peso: 4, valorDeclarado: 80000 },
    });
    pagina.detectChanges();
    const fila = vista.querySelector('tbody')!.textContent;
    expect(fila).toContain('Calle 15');
    expect(fila).toContain('Carrera 33');
    expect(vista.querySelector(`[aria-label="Ver guía del envío ${numeroGuia}"]`)).not.toBeNull();
    expect(
      vista.querySelector(`[aria-label="Ver factura del envío ${numeroGuia}"]`),
    ).not.toBeNull();
  });

  it('distingue una guía ausente de un fallo de consulta y conserva el número buscado', () => {
    cargarHistorial();
    buscar('1000042');
    http.expectOne(ENDPOINTS_VENTAS.detalleEnvio('1000042')).flush(null, {
      status: 404,
      statusText: 'Not Found',
    });
    pagina.detectChanges();
    expect(vista.querySelector('app-estado-vacio')?.textContent).toContain(
      'No hay una venta con el número de guía 1000042.',
    );

    buscar('1000043');
    http.expectOne(ENDPOINTS_VENTAS.detalleEnvio('1000043')).flush(null, {
      status: 500,
      statusText: 'Internal Server Error',
    });
    pagina.detectChanges();
    expect(vista.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos consultar la guía. Intenta de nuevo.',
    );
  });

  it('permite reintentar la carga del reporte después de un error', () => {
    const url = ENDPOINTS_VENTAS.ventas + '?pagina=1&tamano=6';
    http.expectOne(url).flush(null, { status: 503, statusText: 'Service Unavailable' });
    pagina.detectChanges();
    const aviso = vista.querySelector('[role="alert"]')!;
    expect(aviso.textContent).toContain('No pudimos consultar las ventas.');
    aviso.querySelector('button')!.click();
    http.expectOne(url).flush({ pagina: 1, tamano: 6, totalRegistros: 0, ventas: [] });
    pagina.detectChanges();
    expect(vista.querySelector('[role="alert"]')).toBeNull();
    expect(vista.textContent).toContain('Aún no hay ventas');
  });

  it('rechaza los caracteres inválidos antes de consultar la API', () => {
    cargarHistorial();
    buscar('100000X');
    expect(vista.querySelector('[role="alert"]')?.textContent).toContain('número de guía válido');
  });
});
