export const TARIFAS = {
  titulo: 'Tarifas',
  fallo: 'No se pudieron cargar las tarifas.',
  reintentar: 'Reintentar',
  cargando: 'Cargando tarifas…',
  limites: 'Flete y límites',
  hasta: 'Hasta',
  rango: 'y hasta',
  desde: 'Más de',
  kilos: 'kg',
  metrosCubicos: 'm³',
  adicional: 'Cada kilo adicional',
  iva: 'IVA sobre el subtotal',
  volumen: 'Volumen máximo',
  valor: 'Valor máximo',
  recargo: 'Recargo sobre el flete',
  ejemplos: 'Ejemplos de cotización',
  declarado: 'Valor declarado',
  probar: 'Probar',
  probarEnvio: 'Probar envío de',
} as const;

export const EJEMPLOS = [
  { peso: 4, valorDeclarado: 80000, largo: 0.4, ancho: 0.3, alto: 0.2 },
  { peso: 8, valorDeclarado: 600000, largo: 0.5, ancho: 0.5, alto: 0.4 },
  { peso: 15, valorDeclarado: 1200000, largo: 1, ancho: 1, alto: 1 },
] as const;
