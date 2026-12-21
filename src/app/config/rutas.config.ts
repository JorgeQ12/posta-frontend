export const SEGMENTOS = {
  ingreso: 'ingreso',
  nuevoEnvio: 'nuevo-envio',
  ventas: 'ventas',
  tarifas: 'tarifas',
} as const;

export const PARAMETRO_SESION_EXPIRADA = 'expirada';

export const RUTAS = {
  ingreso: `/${SEGMENTOS.ingreso}`,
  nuevoEnvio: `/${SEGMENTOS.nuevoEnvio}`,
  ventas: `/${SEGMENTOS.ventas}`,
  tarifas: `/${SEGMENTOS.tarifas}`,
} as const satisfies Record<keyof typeof SEGMENTOS, string>;
