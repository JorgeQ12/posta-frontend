import { documentoValido, direccionValida, nombreValido } from './persona.validator';

describe('Datos de remitente y destinatario', () => {
  it('conserva los ceros y aplica el formato según el tipo de documento', () => {
    expect(documentoValido('CC', '0012')).toBe(true);
    expect(documentoValido('NIT', 'A002')).toBe(false);
    expect(documentoValido('CE', 'A002')).toBe(true);
    expect(documentoValido('Pasaporte', 'A002')).toBe(true);
    expect(documentoValido('Pasaporte', 'A-002')).toBe(false);
  });

  it('reconoce nombres con tildes y exige una dirección con letras o dígitos', () => {
    expect(nombreValido.test('Muñoz')).toBe(true);
    expect(nombreValido.test('Ana2')).toBe(false);
    expect(direccionValida.test('Calle 10 # 15-20')).toBe(true);
    expect(direccionValida.test(' ## ')).toBe(false);
  });
});
