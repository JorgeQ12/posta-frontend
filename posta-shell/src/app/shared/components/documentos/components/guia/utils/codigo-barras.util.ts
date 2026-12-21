// Code 39 para los diez dígitos y el asterisco de inicio y fin.
const PATRONES = new Map<string, number>([
  ['0', 0x034],
  ['1', 0x121],
  ['2', 0x061],
  ['3', 0x160],
  ['4', 0x031],
  ['5', 0x130],
  ['6', 0x070],
  ['7', 0x025],
  ['8', 0x124],
  ['9', 0x064],
  ['*', 0x094],
]);

/**
 * Dibuja la guía como texto decimal en Code 39 con doce módulos de margen a cada lado.
 * @throws Si un símbolo carece de un patrón de barras.
 */
export function codigoDeBarras(numeroGuia: string) {
  const margen = 12;
  let x = margen;
  const barras: string[] = [];

  for (const simbolo of `*${numeroGuia}*`) {
    const patron = PATRONES.get(simbolo);
    if (patron === undefined) {
      throw new Error('La guía contiene un símbolo no admitido en el código de barras.');
    }

    // Cada símbolo tiene cinco barras y cuatro espacios. Un bit activo triplica el ancho.
    for (let posicion = 0; posicion < 9; posicion++) {
      const ancho = patron & (0x100 >> posicion) ? 3 : 1;
      if (posicion % 2 === 0) {
        barras.push(`M${x} 0h${ancho}v32h-${ancho}Z`);
      }
      x += ancho;
    }
    x += 1;
  }

  return { vista: `0 0 ${x - 1 + margen} 32`, trazado: barras.join('') };
}
