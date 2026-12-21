import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { habilitarDialogos } from '../../../../../testing/dialogo';
import { cargaInterceptor } from '../../../core/interceptors/carga.interceptor';
import { erroresInterceptor } from '../../../core/interceptors/errores.interceptor';
import { CargaService } from '../../../core/services/carga.service';
import { SesionService } from '../../../core/services/sesion.service';
import { ModalService } from '../../../shared/components/modal/services/modal.service';
import { ENDPOINTS_TARIFAS } from '../../tarifas/config/tarifas.endpoints';
import { ENDPOINTS_ADMISION } from '../config/admision.endpoints';
import { INTERVALO_TARIFA_MS, PASO, UNIDAD } from '../constants/nuevo-envio.constants';
import { NuevoEnvioPage } from './nuevo-envio.page';

describe('Cotización y registro de un envío', () => {
  habilitarDialogos();
  const tarifa = {
    idTarifa: 1,
    precioBase: 45000,
    kilosBase: 5,
    precioKiloExtra: 2000,
    porcentajeIva: 0.19,
    volumenMaximo: 1,
    valorMaximo: 1500000,
    recargos: [{ desde: 0, hasta: 1500000, tasa: 0.01 }],
  };
  const paquete = { peso: '4', largo: '40', ancho: '30', alto: '20', valorDeclarado: 80000 };
  const ciudades = [
    { idCiudad: '11001', nombre: 'Bogotá' },
    { idCiudad: '76001', nombre: 'Cali' },
    { idCiudad: '05001', nombre: 'Medellín' },
  ];
  const persona = {
    documento: '123',
    primerNombre: 'Ana',
    primerApellido: 'Díaz',
    telefono: '3000000001',
    idCiudad: '11001',
    direccion: 'Calle 10',
  };
  const cotizacion = {
    idTarifa: tarifa.idTarifa,
    volumen: 0.024,
    flete: 45000,
    tasaRecargo: 0.01,
    recargo: 450,
    subtotal: 45450,
    porcentajeIva: 0.19,
    iva: 8635.5,
    total: 54085.5,
  };
  let pagina: ComponentFixture<NuevoEnvioPage>;
  let envio: NuevoEnvioPage;
  let http: HttpTestingController;
  let vista: HTMLElement;

  // jsdom no implementa el desplazamiento visual de los controles al recibir el foco.
  const sinDesplazamiento = !HTMLElement.prototype.scrollIntoView;
  beforeAll(() => {
    if (sinDesplazamiento) HTMLElement.prototype.scrollIntoView = () => {};
  });
  afterAll(() => {
    if (sinDesplazamiento) Reflect.deleteProperty(HTMLElement.prototype, 'scrollIntoView');
  });

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([cargaInterceptor, erroresInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    pagina = TestBed.createComponent(NuevoEnvioPage);
    vista = pagina.nativeElement;
    envio = pagina.componentInstance;
    http = TestBed.inject(HttpTestingController);
    pagina.detectChanges();
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush(tarifa);
    http.expectOne(ENDPOINTS_ADMISION.ciudades).flush(ciudades);
    envio.campos.paquete.patchValue(paquete);
    pagina.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    http.verify();
  });

  /** Espera el intervalo de escritura y recupera la petición de cotización actual. */
  function cotizar() {
    vi.advanceTimersByTime(250);
    return http.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.cotizar });
  }

  /** Envía el paso visible por el mismo formulario que usa el operador. */
  function avanzar() {
    vista.querySelector<HTMLFormElement>('#registro')!.requestSubmit();
    pagina.detectChanges();
  }

  /** Simula la escritura de un valor completo y actualiza los mensajes del control. */
  function escribir(selector: string, valor: string) {
    const campo = vista.querySelector<HTMLInputElement>(selector)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input', { bubbles: true }));
    pagina.detectChanges();
    return campo;
  }

  /** Envía una tecla desde el control correspondiente y permite revisar la acción predeterminada. */
  function pulsar(selector: string, key: string) {
    const evento = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    vista.querySelector(selector)!.dispatchEvent(evento);
    pagina.detectChanges();
    return evento;
  }

  /** Activa un botón y actualiza la vista antes de la siguiente interacción. */
  function elegir(selector: string) {
    vista.querySelector<HTMLElement>(selector)!.click();
    pagina.detectChanges();
  }

  /** Comprueba que Admisión recibe el tipo y el documento exactos de la persona. */
  function buscarCliente(documento: string, tipoDocumento = 'CC') {
    return http.expectOne(
      (peticion) =>
        peticion.method === 'GET' &&
        peticion.url === ENDPOINTS_ADMISION.clientes &&
        peticion.params.get('tipoDocumento') === tipoDocumento &&
        peticion.params.get('documento') === documento,
    );
  }

  /** Prepara una venta válida hasta la confirmación del importe. */
  function revisarVenta() {
    cotizar().flush(cotizacion);
    envio.campos.remitente.patchValue(persona);
    envio.campos.destinatario.patchValue({ ...persona, documento: '456' });
    envio.paso.set(PASO.revision);
    pagina.detectChanges();
    avanzar();
  }

  it('conserva peso, valor y dimensiones al cambiar la unidad en plena cotización', () => {
    const carga = TestBed.inject(CargaService);
    const original = cotizar();
    expect(carga.activa()).toBe(true);
    envio.borrador.cambiarUnidad(envio.paquete(), UNIDAD.metros);
    pagina.detectChanges();
    expect(original.cancelled).toBe(true);
    expect(carga.activa()).toBe(false);
    const actual = cotizar();
    expect(actual.request.body).toEqual({
      peso: 4,
      valorDeclarado: 80000,
      largo: 0.4,
      ancho: 0.3,
      alto: 0.2,
    });
    actual.flush(cotizacion);
    expect(envio.cotizacion()?.total).toBe(cotizacion.total);
    expect(carga.activa()).toBe(false);
  });

  it('vuelve a cotizar cuando el servidor ya tiene una tarifa distinta', () => {
    cotizar().flush({ ...cotizacion, idTarifa: 2, total: 60095 });
    expect(envio.cotizacion()).toBeNull();
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush({ ...tarifa, idTarifa: 2, precioBase: 50000 });
    pagina.detectChanges();
    cotizar().flush({ ...cotizacion, idTarifa: 2, total: 60095 });
    expect(envio.cotizacion()?.total).toBe(60095);
  });

  describe('Actualización de la tarifa en segundo plano', () => {
    beforeEach(() => {
      vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    });

    afterEach(() => vi.restoreAllMocks());

    it('recotiza un cambio de precio con el mismo identificador y pide aceptar el nuevo total', () => {
      revisarVenta();
      const carga = TestBed.inject(CargaService);
      const modal = TestBed.inject(ModalService);
      expect(modal.plantilla()).not.toBeNull();
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      expect(carga.activa()).toBe(false);
      http.expectOne(ENDPOINTS_TARIFAS.vigente).flush({ ...tarifa, precioBase: 50000 });
      pagina.detectChanges();
      expect(modal.plantilla()).toBeNull();
      const actual = cotizar();
      expect(carga.activa()).toBe(false);
      actual.flush({ ...cotizacion, total: 60095 });
      expect(envio.cotizacion()?.total).toBe(60095);
      expect(envio.precioAnterior()).toBe(cotizacion.total);
      expect(envio.datos().remitente).toMatchObject(persona);
      envio.confirmar();
      http.expectNone(ENDPOINTS_ADMISION.envios);
    });

    it('evita consultas superpuestas, mantiene el precio ante fallos y cancela al salir', () => {
      cotizar().flush(cotizacion);
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      const pendiente = http.expectOne(ENDPOINTS_TARIFAS.vigente);
      window.dispatchEvent(new Event('focus'));
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      http.expectNone(ENDPOINTS_TARIFAS.vigente);
      pendiente.flush(null, { status: 503, statusText: 'Unavailable' });
      expect(TestBed.inject(ModalService).error()).toBeNull();
      expect(envio.errorTarifa()).toBe(false);
      expect(envio.cotizacion()?.total).toBe(cotizacion.total);
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      http.expectOne(ENDPOINTS_TARIFAS.vigente).flush({ ...tarifa });
      pagina.detectChanges();
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      http.expectNone(ENDPOINTS_ADMISION.cotizar);
      const ultima = http.expectOne(ENDPOINTS_TARIFAS.vigente);
      pagina.destroy();
      expect(ultima.cancelled).toBe(true);
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      http.expectNone(ENDPOINTS_TARIFAS.vigente);
    });

    it('pausa el sondeo en una pestaña oculta y durante el registro de la venta', () => {
      revisarVenta();
      const oculta = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      http.expectNone(ENDPOINTS_TARIFAS.vigente);
      oculta.mockReturnValue(false);
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      const pendiente = http.expectOne(ENDPOINTS_TARIFAS.vigente);
      envio.confirmar();
      expect(pendiente.cancelled).toBe(true);
      expect(TestBed.inject(CargaService).activa()).toBe(true);
      vi.advanceTimersByTime(INTERVALO_TARIFA_MS);
      http.expectNone(ENDPOINTS_TARIFAS.vigente);
      http
        .expectOne(ENDPOINTS_ADMISION.envios)
        .flush(null, { status: 403, statusText: 'Forbidden' });
      expect(TestBed.inject(CargaService).activa()).toBe(false);
    });
  });

  it('avisa de los topes al escribir y recupera la ayuda al corregir el valor', () => {
    const campo = escribir('#valorDeclarado', '1.500.001');
    expect(campo.getAttribute('aria-invalid')).toBe('true');
    expect(envio.cobro()).toBeNull();
    avanzar();
    expect(envio.paso()).toBe(PASO.cotizacion);
    vi.advanceTimersByTime(250);
    http.expectNone(ENDPOINTS_ADMISION.cotizar);
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush(tarifa);
    escribir('#valorDeclarado', '80.000');
    expect(campo.hasAttribute('aria-invalid')).toBe(false);
    expect(campo.getAttribute('aria-describedby')).toBe('limite-valor');
    cotizar().flush(cotizacion);
    expect(envio.cobro()?.total).toBe(cotizacion.total);
  });

  it('permite reintentar una cotización fallida sin perder los datos del paquete', () => {
    cotizar().flush({ detail: 'Tarifa no disponible' }, { status: 503, statusText: 'Unavailable' });
    pagina.detectChanges();
    expect(vista.querySelector('[role="alert"]')?.textContent).toContain('Tarifa no disponible');
    expect(vista.querySelector<HTMLButtonElement>('button[type="submit"]')?.disabled).toBe(true);
    elegir('.continuar .enlace');
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush({ ...tarifa });
    pagina.detectChanges();
    cotizar().flush(cotizacion);
    expect(envio.campos.paquete.getRawValue()).toMatchObject(paquete);
    expect(envio.errorPrecio()).toBeNull();
  });

  it('evita avanzar con un catálogo vacío y recupera las ciudades tras un fallo', () => {
    cotizar().flush(cotizacion);
    envio.cargarCiudades();
    http.expectOne(ENDPOINTS_ADMISION.ciudades).flush([]);
    avanzar();
    expect(vista.querySelector('app-estado-vacio')?.textContent).toContain('No hay ciudades');
    elegir('app-estado-vacio button');
    http.expectOne(ENDPOINTS_ADMISION.ciudades).flush(null, { status: 500, statusText: 'Error' });
    pagina.detectChanges();
    expect(vista.textContent).toContain('No se pudieron consultar las ciudades');
    elegir('.catalogo button');
    http.expectOne(ENDPOINTS_ADMISION.ciudades).flush(ciudades);
    pagina.detectChanges();
    expect(vista.querySelector('#remitente-documento')).not.toBeNull();
    expect(envio.cotizacion()?.total).toBe(cotizacion.total);
  });

  describe('Datos de las personas', () => {
    const documento = '#remitente-documento';
    const ciudad = '#remitente-idCiudad';
    const buscador = '#remitente [role="combobox"]';
    const nombre = '#remitente-primerNombre';
    const lectura = () => vista.querySelector<HTMLInputElement>(nombre)!.readOnly;

    beforeEach(() => {
      cotizar().flush(cotizacion);
      avanzar();
    });

    it('espera al tercer dígito, cancela la consulta anterior y conserva los ceros iniciales', () => {
      escribir(documento, '00');
      vi.advanceTimersByTime(350);
      http.expectNone((peticion) => peticion.url === ENDPOINTS_ADMISION.clientes);
      escribir(documento, '001');
      vi.advanceTimersByTime(300);
      const anterior = buscarCliente('001');
      escribir(documento, '0012');
      expect(anterior.cancelled).toBe(true);
      expect(lectura()).toBe(true);
      vi.advanceTimersByTime(300);
      buscarCliente('0012').flush({ ...persona, documento: '0012' });
      pagina.detectChanges();
      expect(envio.campos.remitente.value.documento).toBe('0012');
      expect(vista.querySelector<HTMLInputElement>(nombre)?.value).toBe('Ana');
      expect(lectura()).toBe(true);
      elegir('#remitente .estado-cliente button');
      expect(lectura()).toBe(false);
      escribir('#remitente-direccion', 'Calle 12');
      expect(envio.datos().remitente.direccion).toBe('Calle 12');
      escribir(documento, '002');
      expect(lectura()).toBe(true);
      expect(envio.campos.remitente.value.direccion).toBe('');
    });

    it('busca con Enter sin enviar el formulario y permite completar un cliente nuevo', () => {
      escribir(documento, '42');
      expect(pulsar(documento, 'Enter').defaultPrevented).toBe(true);
      buscarCliente('42').flush(null, { status: 404, statusText: 'Not Found' });
      pagina.detectChanges();
      expect(lectura()).toBe(false);
      expect(envio.campos.destinatario.untouched).toBe(true);
      expect(vista.querySelector(nombre)?.hasAttribute('aria-invalid')).toBe(false);
      avanzar();
      expect(envio.paso()).toBe(PASO.personas);
      expect(vista.querySelector(nombre)?.getAttribute('aria-invalid')).toBe('true');
      escribir(nombre, 'María3');
      escribir('#remitente-telefono', '300 123');
      escribir('#remitente-direccion', 'Calle 10#2!');
      expect(envio.campos.remitente.value).toMatchObject({
        primerNombre: 'María',
        telefono: '300123',
        direccion: 'Calle 10#2',
      });
      expect(vista.querySelector(nombre)?.hasAttribute('aria-invalid')).toBe(false);
    });

    it('mantiene editable la dirección precargada de 151 caracteres y permite corregirla a 150', () => {
      const direccion = 'A'.repeat(151);
      escribir(documento, persona.documento);
      vi.advanceTimersByTime(300);
      buscarCliente(persona.documento).flush({ ...persona, direccion });
      envio.campos.destinatario.patchValue({ ...persona, documento: '456' });
      pagina.detectChanges();
      const campo = vista.querySelector<HTMLInputElement>('#remitente-direccion')!;
      expect(campo.value).toBe(direccion);
      expect(campo.readOnly).toBe(false);
      expect(campo.getAttribute('aria-invalid')).toBe('true');
      expect(vista.textContent).toContain('La dirección admite hasta 150 caracteres.');
      avanzar();
      expect(envio.paso()).toBe(PASO.personas);
      escribir('#remitente-direccion', direccion.slice(1));
      expect(campo.hasAttribute('aria-invalid')).toBe(false);
      avanzar();
      expect(envio.paso()).toBe(PASO.revision);
    });

    it('mantiene el documento anterior cuando se intenta pegar una identificación inválida', () => {
      const entrada = escribir(documento, '123');
      const pegar = new Event('paste', { bubbles: true, cancelable: true });
      Object.defineProperty(pegar, 'clipboardData', { value: { getData: () => '4Z' } });
      entrada.dispatchEvent(pegar);
      entrada.dispatchEvent(new Event('blur'));
      buscarCliente('123').flush(persona);
      pagina.detectChanges();
      expect(pegar.defaultPrevented).toBe(true);
      expect(entrada.value).toBe('123');
      expect(envio.campos.remitente.controls.documento.hasError('pegadoInvalido')).toBe(true);
    });

    it('deja editar un cliente incompleto y permite entrada manual tras un reintento fallido', () => {
      escribir(documento, '123');
      vi.advanceTimersByTime(300);
      buscarCliente('123').flush({ ...persona, telefono: '' });
      pagina.detectChanges();
      expect(lectura()).toBe(false);
      expect(envio.campos.remitente.value.primerNombre).toBe('Ana');
      escribir(documento, '456');
      vi.advanceTimersByTime(300);
      const fallo = { status: 503, statusText: 'Unavailable' };
      buscarCliente('456').flush(null, fallo);
      pagina.detectChanges();
      expect(lectura()).toBe(true);
      elegir('#remitente .alternativas button:first-child');
      buscarCliente('456').flush(null, fallo);
      pagina.detectChanges();
      elegir('#remitente .alternativas button:last-child');
      expect(lectura()).toBe(false);
      expect(envio.campos.remitente.value.primerNombre).toBe('');
      escribir(nombre, 'Luis');
      expect(envio.datos().remitente.primerNombre).toBe('Luis');
    });

    it('elige pasaporte por teclado y consulta la identificación alfanumérica en mayúsculas', () => {
      pulsar('#remitente-tipoDocumento', 'ArrowDown');
      const lista = '#lista-remitente-tipoDocumento';
      pulsar(lista, 'End');
      pulsar(lista, 'Enter');
      escribir(documento, 'ab012');
      pulsar(documento, 'Enter');
      buscarCliente('AB012', 'Pasaporte').flush(null, { status: 404, statusText: 'Not Found' });
      pagina.detectChanges();
      expect(lectura()).toBe(false);
      expect(envio.datos().remitente.documento).toBe('AB012');
    });

    it('filtra ciudades sin tildes y descarta el filtro al pulsar Escape', () => {
      expect(vista.querySelector<HTMLButtonElement>(ciudad)?.disabled).toBe(true);
      escribir(documento, '123');
      pulsar(documento, 'Enter');
      buscarCliente('123').flush(null, { status: 404, statusText: 'Not Found' });
      pagina.detectChanges();
      elegir(ciudad);
      escribir(buscador, ' MEDELLIN ');
      expect(vista.querySelectorAll('[role="option"]')).toHaveLength(1);
      pulsar(buscador, 'Enter');
      expect(envio.datos().remitente.idCiudad).toBe('05001');
      expect(vista.querySelector(ciudad)?.textContent).toContain('Medellín');
      elegir(ciudad);
      expect(vista.querySelectorAll('[role="option"]')).toHaveLength(ciudades.length);
      escribir(buscador, 'Inexistente');
      pulsar(buscador, 'ArrowDown');
      pulsar(buscador, 'Enter');
      expect(vista.textContent).toContain('No encontramos esa ciudad');
      pulsar(buscador, 'Escape');
      expect(vista.querySelector(buscador)).toBeNull();
      expect(envio.datos().remitente.idCiudad).toBe('05001');
      elegir(ciudad);
      pulsar(buscador, 'ArrowDown');
      expect(envio.datos().remitente.idCiudad).toBe('05001');
      pulsar(buscador, 'Enter');
      expect(envio.datos().remitente.idCiudad).toBe('11001');
    });

    it('intercambia origen y destino, conserva las correcciones y borra el borrador al salir', () => {
      escribir(documento, '123');
      escribir('#destinatario-documento', '456');
      vi.advanceTimersByTime(300);
      buscarCliente('123').flush(persona);
      buscarCliente('456').flush({
        ...persona,
        documento: '456',
        primerNombre: 'Luis',
        idCiudad: '76001',
      });
      pagina.detectChanges();
      elegir('#remitente header button');
      expect(envio.datos().remitente.documento).toBe('456');
      expect(envio.datos().destinatario.documento).toBe('123');
      elegir('#remitente .estado-cliente button');
      escribir('#remitente-direccion', 'Carrera 8');
      avanzar();
      expect(envio.paso()).toBe(PASO.revision);
      elegir('[aria-label="Editar remitente"]');
      expect(envio.datos().remitente.direccion).toBe('Carrera 8');
      expect(envio.borrador.editando()).toBe(true);
      vi.advanceTimersByTime(300);
      http.expectNone((peticion) => peticion.url === ENDPOINTS_ADMISION.clientes);
      TestBed.inject(SesionService).descartar();
      expect(envio.campos.remitente.value.documento).toBe('');
      expect(envio.campos.destinatario.value.direccion).toBe('');
      expect(envio.campos.paquete.value.valorDeclarado).toBeNull();
      expect(envio.paso()).toBe(PASO.cotizacion);
    });
  });

  it.each([
    [403, null, 'No puedes registrar ventas.'],
    [400, { errors: { direccion: ['Dirección inválida.'] } }, 'Dirección inválida.'],
    [503, null, 'Consulta Ventas antes de volver a intentarlo.'],
  ] as const)(
    'conserva el borrador cuando el registro devuelve %s',
    (status, respuesta, mensaje) => {
      revisarVenta();
      envio.confirmar();
      http.expectOne(ENDPOINTS_ADMISION.envios).flush(respuesta, { status, statusText: 'Error' });
      pagina.detectChanges();
      expect(vista.querySelector('[role="alert"]')?.textContent).toContain(mensaje);
      expect(envio.guardando()).toBe(false);
      expect(envio.venta()).toBeNull();
      expect(envio.datos().remitente).toMatchObject(persona);
    },
  );

  it('vuelve al paquete si la tarifa reduce los límites al confirmar', () => {
    revisarVenta();
    envio.confirmar();
    http
      .expectOne(ENDPOINTS_ADMISION.envios)
      .flush(
        { detail: 'Supera el límite de valor declarado.' },
        { status: 422, statusText: 'Unprocessable Entity' },
      );
    expect(envio.paso()).toBe(PASO.cotizacion);
    expect(envio.errorPrecio()?.fueraDeLimites).toBe(true);
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush({ ...tarifa, idTarifa: 2, valorMaximo: 50000 });
    pagina.detectChanges();
    expect(envio.excedido()).toBe(true);
    expect(envio.cotizacion()).toBeNull();
    expect(envio.datos().destinatario.documento).toBe('456');
  });

  it('impide confirmar un precio anterior tras actualizar la tarifa al volver a la pestaña', () => {
    revisarVenta();
    window.dispatchEvent(new Event('focus'));
    http.expectOne(ENDPOINTS_TARIFAS.vigente).flush({ ...tarifa, idTarifa: 2, precioBase: 50000 });
    pagina.detectChanges();
    envio.confirmar();
    http.expectNone(ENDPOINTS_ADMISION.envios);
    cotizar().flush({ ...cotizacion, idTarifa: 2, total: 60095 });
    expect(envio.cotizacion()?.total).toBe(60095);
    expect(envio.precioAnterior()).toBe(cotizacion.total);
    envio.prepararEnvio();
    expect(envio.paso()).toBe(PASO.cotizacion);
    expect(envio.campos.remitente.value.documento).toBe('');
    expect(envio.precioAnterior()).toBeNull();
  });

  it('presenta la guía asignada y factura a nombre del remitente sin volver a registrar la venta', () => {
    revisarVenta();
    envio.confirmar();
    const registro = http.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.envios });
    registro.flush(
      {
        ...registro.request.body,
        fechaCreacion: '2026-12-20T12:00:00Z',
        numeroGuia: '1000001',
        remitente: { ...persona, tipoDocumento: 'CC', nombreCiudad: 'Bogotá' },
        destinatario: {
          ...persona,
          tipoDocumento: 'CC',
          documento: '456',
          primerNombre: 'Luis',
          idCiudad: '76001',
          nombreCiudad: 'Cali',
        },
        cobro: cotizacion,
      },
      { status: 201, statusText: 'Created' },
    );
    pagina.detectChanges();
    const confirmacion = vista.querySelector('app-venta-confirmada dialog[open]')!;
    expect(confirmacion.textContent).toContain('1000001');
    expect(confirmacion.textContent).toContain('Bogotá');
    expect(confirmacion.textContent).toContain('Cali');
    expect(confirmacion.textContent).toContain('Imprimir guía');
    expect(confirmacion.textContent).toContain('Generar factura');
    elegir('app-venta-confirmada .documentos button:first-child');
    expect(vista.querySelector('app-guia .paquete')?.textContent).toMatch(/0[.,]024\s*m³/);
    elegir('[aria-label="Tipo de documento"] button:nth-of-type(2)');
    const titular = vista.querySelector('app-factura .partes section:first-child')!;
    expect(titular.textContent).toContain('Ana Díaz');
    expect(titular.textContent).toContain('CC 123');
    expect(titular.textContent).not.toContain('Luis');
    http.expectNone(ENDPOINTS_ADMISION.envios);
  });

  it('impide un doble registro y requiere otra confirmación si cambia el total', () => {
    revisarVenta();
    envio.confirmar();
    envio.confirmar();
    const venta = http.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.envios });
    expect(venta.request.body.totalAceptado).toBe(cotizacion.total);
    venta.flush(
      { cotizacion: { ...cotizacion, idTarifa: 2, total: 60095 } },
      { status: 409, statusText: 'Conflict' },
    );
    expect(envio.precioAnterior()).toBe(cotizacion.total);
    expect(envio.cotizacion()?.total).toBe(60095);
    envio.confirmar();
    http.expectNone(ENDPOINTS_ADMISION.envios);
    avanzar();
    envio.confirmar();
    const aceptada = http.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.envios });
    expect(aceptada.request.body.totalAceptado).toBe(60095);
    aceptada.flush({
      ...aceptada.request.body,
      numeroGuia: '9007199254740993',
      remitente: { ...aceptada.request.body.remitente, nombreCiudad: 'Bogotá' },
      destinatario: { ...aceptada.request.body.destinatario, nombreCiudad: 'Bogotá' },
      cobro: { ...cotizacion, idTarifa: 2, total: 60095 },
    });
    expect(envio.venta()?.numeroGuia).toBe('9007199254740993');
    expect(envio.paso()).toBe(PASO.cotizacion);
  });
});
