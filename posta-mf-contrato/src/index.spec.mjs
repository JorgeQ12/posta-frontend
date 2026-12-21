import assert from 'node:assert/strict';
import test from 'node:test';
import * as contrato from 'posta-mf-contrato';

test('la raíz solo expone los valores públicos de Posta en ejecución', () => {
  assert.deepEqual(Object.keys(contrato).sort(), [
    'DestinoPortal',
    'MODULO_EXPUESTO',
    'ResultadoIngreso',
    'ResultadoModal',
    'TipoDocumentoVenta',
    'TipoModal',
    'esMontaje',
  ]);
});

test('las rutas internas del contrato no son entradas públicas', async () => {
  for (const ruta of ['src/index.ts', 'dist/index.js', 'dist/enums/modales/tipo-modal.enum.js']) {
    await assert.rejects(import('posta-mf-contrato/' + ruta), {
      code: 'ERR_PACKAGE_PATH_NOT_EXPORTED',
    });
  }
});
