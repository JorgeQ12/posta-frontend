import assert from 'node:assert/strict';
import test from 'node:test';
import { esMontaje } from 'posta-mf-contrato';

test('comprueba las operaciones sin ejecutar el código del remoto', () => {
  const operacion = () => assert.fail('La validación debe limitarse a comprobar la forma.');
  const montaje = { actualizar: operacion, desmontar: operacion };
  assert.equal(esMontaje(montaje), true);
  assert.equal(esMontaje({ ...montaje, puedeSalir: operacion }), true);
});

test('rechaza respuestas incompletas y miembros no invocables', () => {
  const actualizar = () => undefined;
  const desmontar = () => undefined;
  for (const valor of [
    null,
    undefined,
    'montar',
    {},
    { actualizar },
    { desmontar },
    { actualizar: true, desmontar },
    { actualizar, desmontar: null },
    { actualizar, desmontar, puedeSalir: false },
  ]) {
    assert.equal(esMontaje(valor), false);
  }
});
