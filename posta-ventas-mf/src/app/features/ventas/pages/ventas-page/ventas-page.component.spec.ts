import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { DestinoPortal, type ServiciosShell, TipoDocumentoVenta } from 'posta-mf-contrato';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { appConfig } from '../../../../app.config';
import { SERVICIOS_SHELL } from '../../../../core/integracion-shell/tokens/servicios-shell.token';
import { envio, reporte, venta } from '../../testing/ventas.fixture';
import { VentasPageComponent } from './ventas-page.component';

describe('VentasPageComponent', () => {
  const urlEnvio = `/api/v1/envios/${venta.numeroGuia}`;
  let vista: ComponentFixture<VentasPageComponent>;
  let raiz: HTMLElement;
  let http: HttpTestingController;

  function iniciar(servicios?: ServiciosShell) {
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClient(),
        provideHttpClientTesting(),
        ...(servicios ? [{ provide: SERVICIOS_SHELL, useValue: servicios }] : []),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    vista = TestBed.createComponent(VentasPageComponent);
    raiz = vista.nativeElement;
    vista.detectChanges();
    return historial();
  }

  function historial() {
    return http.expectOne((peticion) => peticion.url === '/api/v1/reportes/ventas');
  }

  afterEach(() => http.verify());

  it.each([
    ['9223372036854775808', 'supera el máximo'],
    ['000123', 'sin letras, espacios ni ceros'],
    ['123.4', 'sin letras, espacios ni ceros'],
  ])('muestra el rechazo del valor %s sin consultar la API', (valor, mensaje) => {
    iniciar().flush(reporte);
    vista.detectChanges();
    const campo = raiz.querySelector('input')!;
    campo.value = valor;
    raiz.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    vista.detectChanges();
    expect(raiz.querySelector('.filtros .error')?.textContent).toContain(mensaje);
    http.expectNone(() => true);
  });

  it('conserva las filas y permite volver a abrir una guía después de un error de detalle', async () => {
    const abrir = vi.fn().mockResolvedValue(undefined);
    iniciar({ documentos: { abrir } }).flush(reporte);
    vista.detectChanges();
    const guia = raiz.querySelector<HTMLButtonElement>('.documentos button')!;
    guia.click();
    http.expectOne(urlEnvio).flush(null, { status: 404, statusText: 'No encontrada' });
    vista.detectChanges();
    expect(raiz.querySelector('.error-ventas')?.textContent).toContain(venta.numeroGuia);
    expect(abrir).not.toHaveBeenCalled();
    expect(guia.disabled).toBe(false);
    guia.click();
    http.expectOne(urlEnvio).flush(envio);
    await vista.whenStable();
    vista.detectChanges();
    expect(abrir).toHaveBeenCalledExactlyOnceWith({ tipo: TipoDocumentoVenta.Guia, envio });
    expect(raiz.querySelector('.error-ventas')).toBeNull();
  });

  it('permite pegar solo dígitos sin truncar guías extensas', () => {
    iniciar().flush(reporte);
    vista.detectChanges();
    const campo = raiz.querySelector('input')!;
    for (const [valor, prohibido] of [
      [venta.numeroGuia, false],
      ['12a', true],
    ] as const) {
      const pegar = new Event('paste', { cancelable: true });
      Object.defineProperty(pegar, 'clipboardData', { value: { getData: () => valor } });
      campo.dispatchEvent(pegar);
      expect(pegar.defaultPrevented).toBe(prohibido);
    }
  });

  it('ubica el enlace de Nuevo envío en el estado vacío y delega la navegación', () => {
    const enlace = vi.fn(() => '/nuevo-envio');
    const ir = vi.fn(async (_ruta: string, evento?: MouseEvent) => {
      evento?.preventDefault();
      return true;
    });
    iniciar({ navegacion: { enlace, ir } }).flush({ ...reporte, ventas: [], totalRegistros: 0 });
    vista.detectChanges();
    expect(enlace).toHaveBeenCalledWith(DestinoPortal.NuevoEnvio);
    expect(raiz.querySelector('header a')).toBeNull();
    const accion = raiz.querySelector<HTMLAnchorElement>('ventas-estado-vacio a')!;
    expect(accion.getAttribute('href')).toBe('/nuevo-envio');
    accion.click();
    expect(ir).toHaveBeenCalledWith('/nuevo-envio', expect.any(MouseEvent));
  });

  it('permite recuperar un reporte fallido sin habilitar capacidades ausentes', () => {
    iniciar().flush(null, { status: 503, statusText: 'Unavailable' });
    vista.detectChanges();
    const estado = raiz.querySelector('ventas-estado-vacio')!;
    expect(estado.textContent).toContain('No pudimos consultar las ventas');
    estado.querySelector('button')!.click();
    historial().flush(reporte);
    vista.detectChanges();
    expect(raiz.querySelector('ventas-estado-vacio')).toBeNull();
    expect(raiz.querySelector('a')).toBeNull();
    expect(raiz.querySelectorAll('.documentos button:disabled')).toHaveLength(2);
  });

  it('rechaza entradas mixtas y deja volver al historial desde un prefijo corto', () => {
    iniciar().flush(reporte);
    vista.detectChanges();
    const campo = raiz.querySelector('input')!;
    const mixto = new InputEvent('beforeinput', { data: '12a', cancelable: true });
    campo.dispatchEvent(mixto);
    expect(mixto.defaultPrevented).toBe(true);

    campo.value = '12';
    campo.dispatchEvent(new Event('input'));
    vista.detectChanges();
    expect(raiz.querySelector('ventas-estado-vacio')?.textContent).toContain('Busca una guía');
    http.expectNone(() => true);
    raiz.querySelector<HTMLButtonElement>('ventas-estado-vacio button')!.click();
    expect(campo.value).toBe('');
    expect(document.activeElement).toBe(campo);
    historial().flush(reporte);
  });

  it('confirma el valor autocompletado aunque falte el último evento de escritura', () => {
    iniciar().flush(reporte);
    vista.detectChanges();
    raiz.querySelector('input')!.value = venta.numeroGuia;
    raiz.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    http.expectOne(urlEnvio).flush(null, { status: 404, statusText: 'Not Found' });
    vista.detectChanges();
    const estado = raiz.querySelector('ventas-estado-vacio')!;
    expect(estado.textContent).toContain('No encontramos esa guía');
    expect(estado.textContent).toContain(venta.numeroGuia);
    expect(raiz.querySelector('ventas-listado')).toBeNull();
  });

  it('entrega la factura histórica al visor del shell y recupera el foco al cerrar', async () => {
    const abrir = vi.fn(async () => raiz.querySelector('input')!.focus());
    iniciar({ documentos: { abrir } }).flush(reporte);
    vista.detectChanges();
    const factura = raiz.querySelector<HTMLButtonElement>('.documentos button:last-child')!;
    factura.focus();
    factura.click();
    expect(abrir).not.toHaveBeenCalled();
    http.expectOne(urlEnvio).flush(envio);
    expect(abrir).toHaveBeenCalledWith({ tipo: TipoDocumentoVenta.Factura, envio });
    await Promise.resolve();
    expect(document.activeElement).toBe(factura);
  });

  it('descarta el detalle si el shell revoca la visita antes de recibirlo', () => {
    const visita = new AbortController();
    const abrir = vi.fn(async () => undefined);
    iniciar({ documentos: { abrir }, fin: visita.signal }).flush(reporte);
    vista.detectChanges();
    raiz.querySelector<HTMLButtonElement>('.documentos button')!.click();
    const detalle = http.expectOne(urlEnvio);
    visita.abort();
    detalle.flush(envio);
    expect(abrir).not.toHaveBeenCalled();
  });

  it('cancela la solicitud de documento al destruir la página', () => {
    const abrir = vi.fn(async () => undefined);
    iniciar({ documentos: { abrir } }).flush(reporte);
    vista.detectChanges();
    raiz.querySelector<HTMLButtonElement>('.documentos button')!.click();
    const detalle = http.expectOne(urlEnvio);
    vista.destroy();
    expect(detalle.cancelled).toBe(true);
    expect(abrir).not.toHaveBeenCalled();
  });
});
