export const REPORTE_VENTAS = {
  paginaInicial: 1,
  tamanoPagina: 6,
  guiaInicial: '1000001',
  minimoPrefijo: 3,
  esperaBusquedaMs: 300,
  formatoGuia: /^[1-9][0-9]*$/,
  guiaMaxima: '9223372036854775807',
  fecha: "d 'de' MMM 'de' y",
} as const;
