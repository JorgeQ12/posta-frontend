import { TipoModal } from 'posta-mf-contrato';
import { describe, expect, it } from 'vitest';
import { avisoHttp } from './aviso-http.util';

describe('avisoHttp', () => {
  it('distingue errores de conexión y del servidor de los errores locales', () => {
    expect(avisoHttp(0)).toEqual({ tipo: TipoModal.Error, motivo: 'conexion' });
    for (const estado of [500, 503, 599]) {
      expect(avisoHttp(estado)).toEqual({ tipo: TipoModal.Error, motivo: 'servicio' });
    }
    for (const estado of [200, 401, 409, 499, 600]) expect(avisoHttp(estado)).toBeNull();
  });
});
