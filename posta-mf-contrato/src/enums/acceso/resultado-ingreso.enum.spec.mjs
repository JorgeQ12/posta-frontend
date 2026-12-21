import assert from 'node:assert/strict';
import test from 'node:test';
import { ResultadoIngreso } from 'posta-mf-contrato';

test('ResultadoIngreso conserva los valores intercambiados entre aplicaciones', () => {
  assert.deepEqual(ResultadoIngreso, {
    Aceptado: 'aceptado',
    Credenciales: 'credenciales',
    Origen: 'origen',
    Incompleta: 'incompleta',
    Notificado: 'notificado',
    Cancelado: 'cancelado',
    Error: 'error',
  });
});

test('ResultadoIngreso impide modificar sus miembros en ejecución', () => {
  assert.ok(Object.isFrozen(ResultadoIngreso));
  assert.equal(Reflect.set(ResultadoIngreso, 'Aceptado', 'otro'), false);
});
