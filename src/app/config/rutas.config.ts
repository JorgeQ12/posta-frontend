const rutas = {
  ingreso: 'ingreso',
  nuevoEnvio: 'nuevo-envio',
  ventas: 'ventas',
  tarifas: 'tarifas',
} as const;

export const SEGMENTOS = rutas;
export const RUTAS = {
  ingreso: `/${rutas.ingreso}`,
  nuevoEnvio: `/${rutas.nuevoEnvio}`,
  ventas: `/${rutas.ventas}`,
  tarifas: `/${rutas.tarifas}`,
} as const;
