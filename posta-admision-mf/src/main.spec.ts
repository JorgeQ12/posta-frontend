import { expect, it, vi } from 'vitest';

const { iniciar, arrancar } = vi.hoisted(() => ({
  iniciar: vi.fn().mockResolvedValue({}),
  arrancar: vi.fn().mockRejectedValue(new Error('Fallo de arranque de Angular')),
}));

vi.mock('@angular-architects/native-federation', () => ({ initFederation: iniciar }));
vi.mock('@angular/platform-browser', async (original) => ({
  ...(await original<typeof import('@angular/platform-browser')>()),
  bootstrapApplication: arrancar,
}));

it('espera la federación y habilita el reintento si falla el arranque independiente', async () => {
  const aviso = document.createElement('div');
  aviso.id = 'fallo-arranque';
  aviso.hidden = true;
  const boton = document.createElement('button');
  aviso.append(boton);
  document.body.append(aviso);
  try {
    await import('./main');
    await vi.waitFor(() => expect(aviso.hidden).toBe(false));
    expect(iniciar).toHaveBeenCalledExactlyOnceWith({});
    expect(arrancar).toHaveBeenCalledOnce();
    expect(iniciar).toHaveBeenCalledBefore(arrancar);
    expect(boton.onclick).toBeTypeOf('function');
  } finally {
    aviso.remove();
  }
});
