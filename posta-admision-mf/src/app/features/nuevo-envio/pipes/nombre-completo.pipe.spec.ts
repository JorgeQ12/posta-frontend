import { expect, it } from 'vitest';
import { envio } from '../testing/admision.fixture';
import { NombreCompletoPipe } from './nombre-completo.pipe';

it('NombreCompletoPipe conserva el orden y omite partes vacías sin dejar espacios extra', () => {
  const pipe = new NombreCompletoPipe();
  expect(pipe.transform(envio.remitente)).toBe('Luis López');
  expect(
    pipe.transform({ ...envio.remitente, segundoNombre: 'José', segundoApellido: 'Díaz' }),
  ).toBe('Luis José López Díaz');
});
