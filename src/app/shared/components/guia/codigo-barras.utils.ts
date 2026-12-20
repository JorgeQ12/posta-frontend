// Code 39. Cada símbolo alterna barras y espacios. Los bits activos triplican el ancho.
const digitos = [0x034, 0x121, 0x061, 0x160, 0x031, 0x130, 0x070, 0x025, 0x124, 0x064];
const delimitador = 0x094;

/** Codifica el número de guía en barras Code 39 y calcula el área de dibujo del SVG. */
export function codigoDeBarras(numeroGuia: number) {
  const patrones = Array.from(String(numeroGuia), (digito) => digitos[Number(digito)]);
  const margen = 12;
  let x = margen;
  let trazado = '';
  for (const patron of [delimitador, ...patrones, delimitador]) {
    for (let bit = 8; bit >= 0; bit--) {
      const ancho = patron & (1 << bit) ? 3 : 1;
      if (bit % 2 === 0) trazado += `M${x} 0h${ancho}v32h-${ancho}Z`;
      x += ancho;
    }
    x++;
  }
  return { trazado, vista: `0 0 ${x - 1 + margen} 32` };
}
