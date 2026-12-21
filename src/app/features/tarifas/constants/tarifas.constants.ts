export const EJEMPLOS = [
  { peso: 4, valorDeclarado: 80000, largo: 0.4, ancho: 0.3, alto: 0.2 },
  { peso: 8, valorDeclarado: 600000, largo: 0.5, ancho: 0.5, alto: 0.4 },
  { peso: 15, valorDeclarado: 1200000, largo: 1, ancho: 1, alto: 1 },
] as const;

export enum ErrorTarifa {
  AccesoDenegado,
  Conflicto,
  DatosInvalidos,
  General,
}
