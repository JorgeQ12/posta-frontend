import assert from 'node:assert/strict';
import test from 'node:test';
import { TipoDocumentoVenta } from 'posta-mf-contrato';

test('TipoDocumentoVenta conserva los valores intercambiados entre aplicaciones', () => {
  assert.deepEqual(TipoDocumentoVenta, {
    Guia: 'guia',
    Factura: 'factura',
  });
});

test('TipoDocumentoVenta impide modificar sus miembros en ejecución', () => {
  assert.ok(Object.isFrozen(TipoDocumentoVenta));
  assert.equal(Reflect.set(TipoDocumentoVenta, 'Guia', 'otro'), false);
});
