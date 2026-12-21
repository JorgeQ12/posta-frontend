import { vi } from 'vitest';
import { habilitarDialogos } from '../../../../../testing/dialogo';
import { REPORTE_VENTAS } from '../constants/ventas.constants';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ENDPOINTS_VENTAS } from '../config/ventas.endpoints';
import { VentasPage } from './ventas.page';

describe('Ventas', () => {
  habilitarDialogos();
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
    expect(
      vista.querySelector(`[aria-label="Imprimir guía del envío ${numeroGuia}"]`),
    ).not.toBeNull();
    expect(
      vista.querySelector(`[aria-label="Imprimir factura del envío ${numeroGuia}"]`),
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

  it('espera tres dígitos, cancela el prefijo anterior y permite volver al historial', () => {
    cargarHistorial();
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      const campo = vista.querySelector('input')!;
      const escribir = (valor: string) => {
        campo.value = valor;
        campo.dispatchEvent(new Event('input'));
        pagina.detectChanges();
        vi.advanceTimersByTime(REPORTE_VENTAS.esperaBusquedaMs);
      };
      escribir('10');
      expect(vista.textContent).toContain('Escribe al menos 3 dígitos');
      http.expectNone((req) => req.url === ENDPOINTS_VENTAS.ventas);
      escribir('100');
      const anterior = http.expectOne((req) => req.params.get('prefijoGuia') === '100');
      escribir('1004');
      expect(anterior.cancelled).toBe(true);
      http
        .expectOne((req) => req.params.get('prefijoGuia') === '1004')
        .flush({
          pagina: 1,
          tamano: 6,
          totalRegistros: 0,
          ventas: [],
        });
      pagina.detectChanges();
      expect(vista.textContent).toContain('Ninguna guía empieza por 1004');
      vista.querySelector<HTMLButtonElement>('app-estado-vacio button')!.click();
      cargarHistorial();
      expect(campo.value).toBe('');
      expect(document.activeElement).toBe(campo);
    } finally {
      vi.useRealTimers();
    }
  });

  it('evita que una entrada mixta se consulte como una guía distinta', () => {
    cargarHistorial();
    const entrada = vista.querySelector('input')!;
    const evento = new InputEvent('beforeinput', { data: '120a34', cancelable: true });
    entrada.dispatchEvent(evento);
    expect(evento.defaultPrevented).toBe(true);
    buscar('9223372036854775808');
    expect(vista.querySelector('[role=alert]')?.textContent).toContain('supera el máximo');
    buscar('');
    cargarHistorial();
  });

  it('mantiene la guía exacta al alternar documentos y reutiliza el detalle para imprimir', () => {
    cargarHistorial();
    const numeroGuia = '9007199254740993';
    buscar(numeroGuia);
    const persona = {
      tipoDocumento: 'CC',
      documento: '1234',
      primerNombre: 'Ana',
      primerApellido: 'Díaz',
      telefono: '3000000001',
      idCiudad: '11001',
      nombreCiudad: 'Bogotá',
      direccion: 'Calle 15',
    };
    http.expectOne(ENDPOINTS_VENTAS.detalleEnvio(numeroGuia)).flush({
      numeroGuia,
      fechaCreacion: venta.fechaCreacion,
      remitente: persona,
      destinatario: { ...persona, documento: '5678', primerNombre: 'Luis', nombreCiudad: 'Cali' },
      paquete: { peso: 4, valorDeclarado: 80000, largo: 0.4, ancho: 0.3, alto: 0.2 },
      cobro: {
        volumen: 0.024000000001,
        flete: 45000,
        tasaRecargo: 0.01,
        recargo: 450,
        subtotal: 45450,
        porcentajeIva: 0.19,
        iva: 8635.5,
        total: 54085.5,
      },
    });
    pagina.detectChanges();
    vista
      .querySelector<HTMLButtonElement>(
        '[aria-label="Imprimir guía del envío ' + numeroGuia + '"]',
      )!
      .click();
    pagina.detectChanges();
    expect(vista.querySelector('app-guia figcaption')?.textContent).toContain(numeroGuia);
    expect(vista.querySelector('app-guia .paquete')?.textContent).toMatch(/0[.,]024000000001\s*m³/);
    expect(vista.querySelector('app-guia figure path')?.getAttribute('d')).toContain('M');
    const hoja = vista.querySelector<HTMLElement>('[aria-label="Vista previa"]')!;
    hoja.scrollTop = 100;
    vista.querySelectorAll<HTMLButtonElement>('[aria-label="Tipo de documento"] button')[1].click();
    pagina.detectChanges();
    expect(hoja.scrollTop).toBe(0);
    expect(hoja.querySelector('app-factura')?.textContent).toContain('Ana Díaz');
    expect(hoja.textContent).toContain(numeroGuia);
    expect(hoja.querySelector('svg[aria-label^="Código QR"] path')?.getAttribute('d')).toContain(
      'M',
    );
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {});
    try {
      vista.querySelector<HTMLButtonElement>('[aria-label="Imprimir"]')!.click();
      expect(imprimir).toHaveBeenCalledOnce();
    } finally {
      imprimir.mockRestore();
    }
    vista.querySelector<HTMLButtonElement>('[aria-label="Cerrar documento"]')!.click();
    pagina.detectChanges();
    expect(vista.querySelector('app-vista-documento')).toBeNull();
    http.expectNone(ENDPOINTS_VENTAS.detalleEnvio(numeroGuia));
  });
});
