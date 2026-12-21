import assert from 'node:assert/strict';
import test from 'node:test';
import { DestinoPortal } from 'posta-mf-contrato';

test('DestinoPortal conserva los valores intercambiados entre aplicaciones', () => {
  assert.deepEqual(DestinoPortal, {
    NuevoEnvio: 'nuevoEnvio',
    Tarifas: 'tarifas',
  });
});

test('DestinoPortal impide modificar sus miembros en ejecución', () => {
  assert.ok(Object.isFrozen(DestinoPortal));
  assert.equal(Reflect.set(DestinoPortal, 'NuevoEnvio', 'otro'), false);
});
