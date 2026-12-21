import { describe, expect, it } from 'vitest';
import { esModuloMf } from './modulo-mf.validator';

describe('esModuloMf', () => {
  it('requiere una función montar en la entrada pública', () => {
    expect(esModuloMf({ montar: () => undefined })).toBe(true);
    for (const entrada of [null, {}, { montar: true }, { default: { montar() {} } }]) {
      expect(esModuloMf(entrada)).toBe(false);
    }
  });
});
