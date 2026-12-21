import { describe, expect, it } from 'vitest';
import { ciudadDisponible, DIRECCION, documentoValido, NOMBRE } from './persona.validator';

describe('Datos de la persona', () => {
  it('conserva ceros iniciales y admite letras solo en CE y pasaporte', () => {
    expect(documentoValido('CC', '000123')).toBe(true);
    expect(documentoValido('NIT', 'A123')).toBe(false);
    expect(documentoValido('CC', 'A123')).toBe(false);
    expect(documentoValido('CE', 'A123')).toBe(true);
    expect(documentoValido('Pasaporte', '00B3')).toBe(true);
    expect(documentoValido('Pasaporte', '00-B3')).toBe(false);
  });

  it('permite tildes y exige contenido en la dirección', () => {
    expect(NOMBRE.test('Muñoz')).toBe(true);
    expect(NOMBRE.test('Muñoz1')).toBe(false);
    expect(DIRECCION.test('Carrera 3 # 8-17')).toBe(true);
    expect(DIRECCION.test('# -')).toBe(false);
  });

  it('rechaza ciudades retiradas o sin nombre', () => {
    const ciudades = [
      { idCiudad: '01', nombre: 'Cali' },
      { idCiudad: '02', nombre: '' },
    ];
    expect(ciudadDisponible(ciudades, '01')).toBe(true);
    expect(ciudadDisponible(ciudades, '02')).toBe(false);
    expect(ciudadDisponible(ciudades, '03')).toBe(false);
  });
});
