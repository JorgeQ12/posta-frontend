import assert from 'node:assert/strict';
import test from 'node:test';
import { TipoModal } from 'posta-mf-contrato';

test('TipoModal conserva los valores intercambiados entre aplicaciones', () => {
  assert.deepEqual(TipoModal, {
    Confirmacion: 'confirmacion',
    Error: 'error',
  });
});

test('TipoModal impide modificar sus miembros en ejecución', () => {
  assert.ok(Object.isFrozen(TipoModal));
  assert.equal(Reflect.set(TipoModal, 'Confirmacion', 'otro'), false);
});
