import assert from 'node:assert/strict';
import test from 'node:test';
import { ResultadoModal } from 'posta-mf-contrato';

test('ResultadoModal conserva los valores intercambiados entre aplicaciones', () => {
  assert.deepEqual(ResultadoModal, {
    Confirmado: 'confirmado',
    Cancelado: 'cancelado',
    Cerrado: 'cerrado',
  });
});

test('ResultadoModal impide modificar sus miembros en ejecución', () => {
  assert.ok(Object.isFrozen(ResultadoModal));
  assert.equal(Reflect.set(ResultadoModal, 'Confirmado', 'otro'), false);
});
