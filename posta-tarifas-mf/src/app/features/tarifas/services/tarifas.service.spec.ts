import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { ServicioCambiosTarifa } from 'posta-mf-contrato';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SERVICIOS_SHELL } from '../../../core/integracion-shell/tokens/servicios-shell.token';
import { ErrorTarifa } from '../enums/tarifa.enum';
import { TARIFA_VIGENTE } from '../testing/tarifa.fixture';
import { TarifasService } from './tarifas.service';

describe('TarifasService', () => {
  const url = '/api/v1/tarifas/vigente';
  const propuesta = { ...TARIFA_VIGENTE, precioBase: 9200 };
  const nueva = { ...propuesta, idTarifa: TARIFA_VIGENTE.idTarifa + 1 };
  let tarifas: TarifasService;
  let http: HttpTestingController;
  let recibir: (dato: unknown) => void;
  const publicar = vi.fn();
  const alConfirmar = vi.fn();

  beforeEach(() => {
    publicar.mockClear();
    alConfirmar.mockClear();
    const cambiosTarifa: ServicioCambiosTarifa = {
      suscribir(escuchar) {
        recibir = escuchar;
        return () => {};
      },
      publicar,
    };
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        TarifasService,
        { provide: SERVICIOS_SHELL, useValue: { cambiosTarifa } },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    tarifas = TestBed.inject(TarifasService);
  });

  afterEach(() => http.verify());

  function consultar() {
    tarifas.recargar();
    return http.expectOne({ method: 'GET', url });
  }

  function editar() {
    consultar().flush(TARIFA_VIGENTE);
    tarifas.editar();
  }

  it('cancela la lectura anterior y reserva el aviso más reciente hasta recibir permiso', () => {
    const anterior = consultar();
    const lectura = consultar();
    expect(anterior.cancelled).toBe(true);
    recibir(nueva);
    recibir(TARIFA_VIGENTE);
    recibir({ idTarifa: nueva.idTarifa + 1 });
    expect(tarifas.tarifa()).toBeUndefined();

    lectura.flush(TARIFA_VIGENTE);
    expect(tarifas.tarifa()).toEqual(nueva);
  });

  it('descarta avisos recibidos antes y después de una consulta denegada', () => {
    const lectura = consultar();
    recibir(nueva);
    lectura.flush(null, { status: 403, statusText: 'Forbidden' });
    recibir(nueva);
    tarifas.editar();
    expect(tarifas.tarifa()).toBeNull();
    expect(tarifas.error()).toBe(ErrorTarifa.AccesoDenegado);
    expect(tarifas.editando()).toBe(false);

    consultar().flush(TARIFA_VIGENTE);
    expect(tarifas.tarifa()).toEqual(TARIFA_VIGENTE);
    expect(tarifas.error()).toBeNull();
  });

  it('actualiza la consulta al recibir una versión superior sin volver a publicarla', () => {
    consultar().flush(TARIFA_VIGENTE);
    recibir(nueva);
    recibir({ ...nueva, precioBase: 1 });
    recibir(TARIFA_VIGENTE);
    expect(tarifas.tarifa()).toEqual(nueva);
    expect(publicar).not.toHaveBeenCalled();
  });

  it('bloquea un borrador desactualizado y exige recargar después de descartarlo', () => {
    editar();
    recibir(TARIFA_VIGENTE);
    expect(tarifas.bloqueado()).toBe(false);
    recibir(nueva);
    expect(tarifas.error()).toBe(ErrorTarifa.Conflicto);
    expect(tarifas.bloqueado()).toBe(true);
    expect(tarifas.tarifa()).toEqual(TARIFA_VIGENTE);
    tarifas.guardar(propuesta, alConfirmar);
    http.expectNone(url);

    tarifas.cancelar();
    expect(tarifas.tarifa()).toBeUndefined();
    http.expectOne({ method: 'GET', url }).flush(nueva);
    expect(tarifas.tarifa()).toEqual(nueva);
    expect(tarifas.editando()).toBe(false);
    expect(tarifas.bloqueado()).toBe(false);
  });

  it('envía una sola vez la versión editada y publica exclusivamente la respuesta válida', () => {
    editar();
    tarifas.guardar(nueva, alConfirmar);
    http.expectNone(url);
    tarifas.guardar(propuesta, alConfirmar);
    const envio = http.expectOne({ method: 'PUT', url });
    expect(envio.request.body).toEqual(propuesta);
    expect(tarifas.guardando()).toBe(true);

    tarifas.guardar(propuesta, alConfirmar);
    tarifas.cancelar();
    tarifas.recargar();
    recibir(nueva);
    http.expectNone(url);
    expect(tarifas.tarifa()).toEqual(TARIFA_VIGENTE);
    expect(tarifas.guardando()).toBe(true);
    expect(publicar).not.toHaveBeenCalled();
    expect(alConfirmar).not.toHaveBeenCalled();

    envio.flush(nueva);
    expect(tarifas.actualizada()).toBe(true);
    expect(tarifas.tarifa()).toEqual(nueva);
    expect(publicar).toHaveBeenCalledExactlyOnceWith(nueva);
    expect(alConfirmar).toHaveBeenCalledOnce();
  });

  it.each([
    [400, ErrorTarifa.DatosInvalidos, false],
    [422, ErrorTarifa.DatosInvalidos, false],
    [403, ErrorTarifa.AccesoDenegado, true],
    [409, ErrorTarifa.Conflicto, true],
    [500, ErrorTarifa.General, false],
  ] as const)('conserva la edición y clasifica HTTP %i', (status, fallo, bloquear) => {
    editar();
    tarifas.guardar(propuesta, alConfirmar);
    http.expectOne({ method: 'PUT', url }).flush(null, { status, statusText: 'Error' });

    expect(tarifas.tarifa()).toEqual(TARIFA_VIGENTE);
    expect(tarifas.error()).toBe(fallo);
    expect(tarifas.editando()).toBe(true);
    expect(tarifas.guardando()).toBe(false);
    expect(tarifas.bloqueado()).toBe(bloquear);
    expect(publicar).not.toHaveBeenCalled();
    expect(alConfirmar).not.toHaveBeenCalled();
  });

  it('rechaza una respuesta incompleta aunque el servidor devuelva HTTP 200', () => {
    editar();
    tarifas.guardar(propuesta, alConfirmar);
    http.expectOne({ method: 'PUT', url }).flush({ idTarifa: nueva.idTarifa });

    expect(tarifas.error()).toBe(ErrorTarifa.General);
    expect(tarifas.tarifa()).toEqual(TARIFA_VIGENTE);
    expect(publicar).not.toHaveBeenCalled();
    expect(alConfirmar).not.toHaveBeenCalled();
  });
});
