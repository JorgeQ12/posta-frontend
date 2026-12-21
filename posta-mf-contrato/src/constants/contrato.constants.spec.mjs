import assert from 'node:assert/strict';
import test from 'node:test';
import { MODULO_EXPUESTO } from 'posta-mf-contrato';

test('el Shell y los remotos usan la misma entrada de Native Federation', () => {
  assert.equal(MODULO_EXPUESTO, './montar');
});
