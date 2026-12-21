import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { SesionService } from '../../../autenticacion/services/sesion.service';
import { sesionVigente } from '../../../autenticacion/testing/sesion.fixture';
import { CargaService } from '../../../carga/services/carga.service';
import { LOGIN, PROTEGIDOS } from '../../catalogo/config/catalogo-mf.config';
import { CargadorRemotoService } from '../../federacion/services/cargador-remoto.service';
import { EstadoMf } from '../enums/estado-mf.enum';
import type { VisitaMf } from '../models/visita-mf.model';
import { OrquestadorMfService } from './orquestador-mf.service';
import { ServiciosMfService } from './servicios-mf.service';

function preparar() {
  const raiz = document.createElement('div');
  const montaje = { actualizar: vi.fn(), desmontar: vi.fn(), puedeSalir: () => false };
  const montar = vi.fn().mockResolvedValue(montaje);
  const cargar = vi.fn().mockResolvedValue({ montar });
  const finalizar = vi.fn();
  const sesion = sesionVigente();
  const crear = vi.fn((visita: VisitaMf) => ({ fin: visita.fin.signal }));
  TestBed.configureTestingModule({
    providers: [
      OrquestadorMfService,
      { provide: CargadorRemotoService, useValue: { cargar } },
      { provide: CargaService, useValue: { iniciar: () => finalizar } },
      { provide: ServiciosMfService, useValue: { crear } },
      { provide: SesionService, useValue: { sesion: () => sesion } },
    ],
  });
  return {
    raiz,
    montaje,
    montar,
    cargar,
    finalizar,
    crear,
    orquestador: TestBed.inject(OrquestadorMfService),
  };
}

describe('OrquestadorMfService', () => {
  it('descarta un montaje síncrono aunque exponga los métodos esperados', async () => {
    const { raiz, montar, montaje, orquestador, finalizar } = preparar();
    montar.mockReturnValueOnce(montaje);
    orquestador.abrir(raiz, LOGIN, LOGIN.rutaBase);
    await vi.waitFor(() => expect(orquestador.estado()).toBe(EstadoMf.Error));
    expect(montaje.actualizar).not.toHaveBeenCalled();
    expect(montaje.desmontar).toHaveBeenCalledOnce();
    expect(finalizar).toHaveBeenCalledOnce();
    expect(raiz.childElementCount).toBe(0);
  });

  it('retira la aplicación si actualizar devuelve una promesa', async () => {
    const { raiz, montaje, orquestador } = preparar();
    montaje.actualizar.mockResolvedValueOnce(undefined);
    orquestador.abrir(raiz, LOGIN, LOGIN.rutaBase);
    await vi.waitFor(() => expect(orquestador.estado()).toBe(EstadoMf.Error));
    expect(raiz.childElementCount).toBe(0);
    expect(montaje.desmontar).toHaveBeenCalledOnce();
    expect(orquestador.puedeSalir()).toBe(true);
  });

  it('aísla un fallo de desmontaje y permite abrir la página siguiente', async () => {
    const { raiz, montaje, orquestador, crear } = preparar();
    const aviso = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      orquestador.abrir(raiz, LOGIN, LOGIN.rutaBase);
      await vi.waitFor(() => expect(orquestador.estado()).toBe(EstadoMf.Activo));
      montaje.desmontar.mockRejectedValueOnce(new Error('Desmontaje fallido'));
      const [primera] = crear.mock.calls[0]!;
      orquestador.abrir(raiz, PROTEGIDOS[0], PROTEGIDOS[0].rutaBase);
      await vi.waitFor(() => expect(orquestador.estado()).toBe(EstadoMf.Activo));
      expect(primera.fin.signal.aborted).toBe(true);
      expect(raiz.childElementCount).toBe(1);
      expect(aviso).toHaveBeenCalledWith('No se completó el desmontaje del MF.');
    } finally {
      aviso.mockRestore();
    }
  });

  it('activa la última URL pendiente y reutiliza la aplicación para la siguiente ruta', async () => {
    const { raiz, montaje, cargar, finalizar, orquestador } = preparar();
    orquestador.abrir(raiz, LOGIN, '/ingreso');
    expect(orquestador.estado()).toBe(EstadoMf.Cargando);
    orquestador.abrir(raiz, LOGIN, '/ingreso?expirada=1');
    await vi.waitFor(() => expect(orquestador.estado()).toBe(EstadoMf.Activo));
    expect(montaje.actualizar).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ rutaActual: '/ingreso?expirada=1' }),
    );
    orquestador.abrir(raiz, LOGIN, '/ingreso');
    orquestador.abrir(raiz, LOGIN, '/ingreso');
    expect(montaje.actualizar).toHaveBeenCalledTimes(2);
    expect(cargar).toHaveBeenCalledOnce();
    expect(finalizar).toHaveBeenCalledOnce();
    expect(orquestador.puedeSalir()).toBe(false);
  });

  it('revoca y desmonta un resultado tardío sin activar la visita anterior', async () => {
    const { raiz, montar, crear, orquestador } = preparar();
    const tardio = { actualizar: vi.fn(), desmontar: vi.fn() };
    let resolver!: (valor: typeof tardio) => void;
    montar.mockReturnValueOnce(new Promise<typeof tardio>((fin) => (resolver = fin)));
    orquestador.abrir(raiz, LOGIN, LOGIN.rutaBase);
    await vi.waitFor(() => expect(crear).toHaveBeenCalledOnce());
    const [primera] = crear.mock.calls[0]!;
    const [admision] = PROTEGIDOS;
    orquestador.abrir(raiz, admision, admision.rutaBase);
    expect(primera.fin.signal.aborted).toBe(true);
    expect(raiz.contains(primera.raiz)).toBe(false);
    resolver(tardio);
    await vi.waitFor(() => expect(tardio.desmontar).toHaveBeenCalledOnce());
    expect(tardio.actualizar).not.toHaveBeenCalled();
    expect(raiz.childElementCount).toBe(1);
    expect(orquestador.estado()).toBe(EstadoMf.Activo);
  });

  it('retira el nodo inválido y permite reintentar en el mismo contenedor', async () => {
    const { raiz, montar, orquestador } = preparar();
    montar.mockResolvedValueOnce({ actualizar: vi.fn() });
    orquestador.abrir(raiz, LOGIN, LOGIN.rutaBase);
    await vi.waitFor(() => expect(orquestador.estado()).toBe(EstadoMf.Error));
    expect(raiz.childElementCount).toBe(0);
    orquestador.abrir(raiz, LOGIN, LOGIN.rutaBase);
    await vi.waitFor(() => expect(orquestador.estado()).toBe(EstadoMf.Activo));
    expect(raiz.childElementCount).toBe(1);
  });
});
