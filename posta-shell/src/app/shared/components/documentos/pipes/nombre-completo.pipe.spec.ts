import { describe, expect, it } from 'vitest';
import { documentoVenta } from '../../../../core/documentos/testing/documento.fixture';
import { NombreCompletoPipe } from './nombre-completo.pipe';

describe('NombreCompletoPipe', () => {
  it('ordena nombres y apellidos y evita espacios por datos opcionales ausentes', () => {
    const pipe = new NombreCompletoPipe();
    const persona = documentoVenta().envio.remitente;
    expect(pipe.transform({ ...persona, segundoNombre: null, segundoApellido: '' })).toBe(
      'Ana Ejemplo',
    );
    expect(pipe.transform({ ...persona, segundoNombre: 'María', segundoApellido: 'Dos' })).toBe(
      'Ana María Ejemplo Dos',
    );
  });
});
