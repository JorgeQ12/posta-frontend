import { decimalValido, enMetros } from './paquete.validator';

it('convierte centímetros en metros y acepta solo medidas positivas completas', () => {
  expect(enMetros('40', 'cm')).toBe(enMetros('0,4', 'm'));
  expect(decimalValido('-1')).toBe(false);
  expect(decimalValido('0,0')).toBe(false);
  expect(decimalValido('1,')).toBe(false);
  expect(decimalValido('1.25')).toBe(true);
});
