import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EN_SEGUNDO_PLANO } from '../../../core/interceptors/tokens/segundo-plano.token';
import { ENDPOINTS_ADMISION } from '../config/endpoints-admision.config';
import { cobro, paquete, tarifa } from '../testing/admision.fixture';
import { AdmisionService } from './admision.service';

describe('AdmisionService', () => {
  let api: AdmisionService;
  let red: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), AdmisionService],
    });
    api = TestBed.inject(AdmisionService);
    red = TestBed.inject(HttpTestingController);
  });

  afterEach(() => red.verify());

  it('conserva los ceros del documento y permite captura manual solo ante un 404', async () => {
    const buscar = () => firstValueFrom(api.consultarCliente('CC', '000123'));
    const url = ENDPOINTS_ADMISION.clientes + '?tipoDocumento=CC&documento=000123';
    const ausente = buscar();
    red.expectOne(url).flush({}, { status: 404, statusText: 'Not Found' });
    await expect(ausente).resolves.toBeNull();
    const fallo = buscar();
    red.expectOne(url).flush({}, { status: 503, statusText: 'Unavailable' });
    await expect(fallo).rejects.toMatchObject({ status: 503 });
  });

  it('rechaza un catálogo con identificadores numéricos', async () => {
    const consulta = firstValueFrom(api.consultarCiudades());
    red.expectOne(ENDPOINTS_ADMISION.ciudades).flush([{ idCiudad: 1, nombre: 'Cali' }]);
    await expect(consulta).rejects.toThrow('Respuesta de Admisión no válida');
  });

  it('recotiza en segundo plano con el paquete normalizado', async () => {
    const consulta = firstValueFrom(api.cotizar(paquete, true));
    const solicitud = red.expectOne({ method: 'POST', url: ENDPOINTS_ADMISION.cotizar });
    expect(solicitud.request.body).toEqual(paquete);
    expect(solicitud.request.context.get(EN_SEGUNDO_PLANO)).toBe(true);
    solicitud.flush({ ...tarifa, ...cobro });
    await expect(consulta).resolves.toMatchObject(cobro);
  });

  it('acepta una contrapropuesta solo ante un 409 con un cobro completo', () => {
    const interpretar = (status: number, cotizacion: unknown) =>
      api.interpretarError(new HttpErrorResponse({ status, error: { cotizacion } }));
    expect(interpretar(409, cobro).cotizacion).toEqual(cobro);
    expect(interpretar(409, { total: 1000 }).cotizacion).toBeNull();
    expect(interpretar(422, cobro)).toMatchObject({ cotizacion: null, fueraDeLimites: true });
    expect(interpretar(403, null).rechazada).toBe(true);
  });
});
