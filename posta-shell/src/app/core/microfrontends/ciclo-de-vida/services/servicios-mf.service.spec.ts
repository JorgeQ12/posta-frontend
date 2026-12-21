import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DestinoPortal, ResultadoIngreso, ResultadoModal, TipoModal } from 'posta-mf-contrato';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SesionService } from '../../../autenticacion/services/sesion.service';
import { sesionVigente } from '../../../autenticacion/testing/sesion.fixture';
import { CargaService } from '../../../carga/services/carga.service';
import { RUTAS } from '../../../config/rutas.config';
import { DocumentosService } from '../../../documentos/services/documentos.service';
import { documentoVenta } from '../../../documentos/testing/documento.fixture';
import { ModalService } from '../../../modales/services/modal.service';
import { LOGIN, PROTEGIDOS } from '../../catalogo/config/catalogo-mf.config';
import type { DefinicionMf } from '../../models/definicion-mf.model';
import type { VisitaMf } from '../models/visita-mf.model';
import { ServiciosMfService } from './servicios-mf.service';

const [admision, ventas, tarifas] = PROTEGIDOS;

function preparar() {
  vi.stubGlobal('BroadcastChannel', undefined);
  const sesiones = {
    sesion: vi.fn().mockReturnValue(sesionVigente()),
    vencer: vi.fn(),
    ingresar: vi.fn(),
  };
  const mostrar = vi.fn();
  const navigateByUrl = vi.fn().mockResolvedValue(true);
  TestBed.configureTestingModule({
    providers: [
      { provide: SesionService, useValue: sesiones },
      { provide: Router, useValue: { navigateByUrl, currentNavigation: () => null } },
      { provide: ModalService, useValue: { mostrar } },
    ],
  });
  const servicio = TestBed.inject(ServiciosMfService);
  function abrir(mf: DefinicionMf) {
    const visita: VisitaMf = {
      mf,
      contexto: { mf: { id: mf.id }, rutaBase: mf.rutaBase, rutaActual: mf.rutaBase },
      raiz: document.createElement('div'),
      sesion: sesiones.sesion(),
      fin: new AbortController(),
      activa: true,
      cerrando: false,
    };
    return { visita, servicios: servicio.crear(visita) };
  }
  return { abrir, mostrar, sesiones, navigateByUrl };
}

describe('ServiciosMfService', () => {
  it('descarta una confirmación tardía tanto al cancelar la acción como al cerrar la visita', async () => {
    const { abrir, mostrar } = preparar();
    const { visita, servicios } = abrir(admision);
    const solicitud = {
      tipo: TipoModal.Confirmacion,
      titulo: 'Confirmar',
      texto: '¿Registrar?',
      etiquetaConfirmar: 'Sí',
      icono: 'paquete',
    } as const;
    mostrar.mockResolvedValue(ResultadoModal.Confirmado);
    expect(await servicios.modales!.mostrar(solicitud)).toBe(ResultadoModal.Confirmado);
    const accion = new AbortController();
    const pendiente = servicios.modales!.mostrar(solicitud, accion.signal);
    accion.abort();
    expect(await pendiente).toBe(ResultadoModal.Cancelado);
    expect(mostrar.mock.calls[1]![1].aborted).toBe(true);
    visita.fin.abort();
    expect(await servicios.modales!.mostrar(solicitud)).toBe(ResultadoModal.Cancelado);
    expect(mostrar).toHaveBeenCalledTimes(2);
  });

  it('vincula la apertura del visor y la carga a la visita que las solicitó', async () => {
    const { abrir } = preparar();
    const { servicios, visita } = abrir(ventas);
    const visor = TestBed.inject(DocumentosService);
    const carga = TestBed.inject(CargaService);
    const documento = documentoVenta();
    const finalizar = servicios.carga!.iniciar();
    const cierre = servicios.documentos!.abrir(documento);
    expect(visor.actual()?.vista).toBe(documento);
    expect(carga.activa()).toBe(true);
    visita.fin.abort();
    await cierre;
    finalizar();
    await servicios.documentos!.abrir(documento);
    expect(visor.actual()).toBeNull();
    expect(carga.activa()).toBe(false);
  });

  it('intercepta el clic normal y contiene un rechazo del router', async () => {
    const { abrir, navigateByUrl } = preparar();
    const { servicios } = abrir(admision);
    navigateByUrl.mockRejectedValueOnce(new Error('Ruta cancelada'));
    const clic = new MouseEvent('click', { cancelable: true });
    expect(await servicios.navegacion!.ir(RUTAS.tarifas, clic)).toBe(false);
    expect(clic.defaultPrevented).toBe(true);
    expect(navigateByUrl).toHaveBeenCalledExactlyOnceWith(RUTAS.tarifas);
  });

  it('conserva el último borrador al desmontar y permite descartarlo en la siguiente visita', () => {
    const { abrir } = preparar();
    const { servicios, visita } = abrir(admision);
    visita.activa = false;
    visita.cerrando = true;
    visita.fin.abort();
    servicios.estado!.guardar({ paso: 2 });
    visita.cerrando = false;
    const estado = abrir(admision).servicios.estado!;
    expect(estado.leer()).toEqual({ paso: 2 });
    estado.guardar(null);
    expect(abrir(admision).servicios.estado!.leer()).toBeUndefined();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('habilita el ingreso público solo durante la visita a Login', async () => {
    const { abrir, sesiones } = preparar();
    sesiones.sesion.mockReturnValue(null);
    const { servicios, visita } = abrir(LOGIN);
    expect(Object.keys(servicios).sort()).toEqual(['acceso', 'fin']);
    expect(() => abrir(ventas)).toThrow('sesión vigente');
    visita.fin.abort();
    const datos = { usuario: 'ejemplo', clave: 'ejemplo' };
    expect(await servicios.acceso!.ingresar(datos)).toBe(ResultadoIngreso.Cancelado);
    expect(sesiones.ingresar).not.toHaveBeenCalled();
  });

  it('limita los documentos a Admisión y Ventas y las confirmaciones a Admisión', () => {
    const { abrir } = preparar();
    for (const mf of PROTEGIDOS) {
      const { servicios } = abrir(mf);
      expect(!!servicios.documentos).toBe(mf !== tarifas);
      expect(!!servicios.modales).toBe(mf === admision);
      expect(!!servicios.estado).toBe(mf === admision);
      expect(servicios.acceso).toBeUndefined();
    }
  });

  it('aísla el borrador por copia, visita y cuenta', () => {
    const { abrir, sesiones } = preparar();
    const { servicios, visita } = abrir(admision);
    const borrador = { paquete: { peso: 3 } };
    servicios.estado!.guardar(borrador);
    borrador.paquete.peso = 9;
    visita.fin.abort();
    servicios.estado!.guardar(null);
    expect(servicios.estado!.leer()).toBeUndefined();
    const segunda = abrir(admision).servicios.estado!;
    expect(segunda.leer()).toEqual({ paquete: { peso: 3 } });
    sesiones.sesion.mockReturnValue(sesionVigente());
    expect(segunda.leer()).toBeUndefined();
    expect(abrir(admision).servicios.estado!.leer()).toBeUndefined();
  });

  it('solo navega al destino asignado y respeta los clics modificados', async () => {
    const { abrir, navigateByUrl } = preparar();
    const { servicios, visita } = abrir(ventas);
    const navegacion = servicios.navegacion!;
    expect(navegacion.enlace(DestinoPortal.NuevoEnvio)).toBe(RUTAS.nuevoEnvio);
    expect(navegacion.enlace(DestinoPortal.Tarifas)).toBeNull();
    const clic = new MouseEvent('click', { ctrlKey: true, cancelable: true });
    expect(await navegacion.ir(RUTAS.nuevoEnvio, clic)).toBe(false);
    expect(clic.defaultPrevented).toBe(false);
    expect(await navegacion.ir(RUTAS.tarifas)).toBe(false);
    expect(await navegacion.ir(RUTAS.nuevoEnvio)).toBe(true);
    visita.fin.abort();
    expect(await navegacion.ir(RUTAS.nuevoEnvio)).toBe(false);
    expect(navigateByUrl).toHaveBeenCalledExactlyOnceWith(RUTAS.nuevoEnvio);
  });

  it('diferencia avisos locales, fallos globales y un 401 tardío', () => {
    const { abrir, sesiones, mostrar } = preparar();
    const { servicios, visita } = abrir(tarifas);
    const informar = servicios.informarErrorHttp!;
    informar(503, 'local');
    informar(500, 'global');
    expect(mostrar).toHaveBeenCalledExactlyOnceWith(
      { tipo: TipoModal.Error, estado: 500 },
      visita.fin.signal,
    );
    informar(401, 'local');
    sesiones.sesion.mockReturnValue(sesionVigente());
    informar(401, 'global');
    expect(sesiones.vencer).toHaveBeenCalledExactlyOnceWith(visita.sesion);
  });
});
