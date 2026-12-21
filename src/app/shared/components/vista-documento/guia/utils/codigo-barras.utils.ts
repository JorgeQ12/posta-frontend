// Code 39. Cada símbolo alterna barras y espacios. Los bits activos triplican el ancho.
const digitos: Record<string, number> = {
  '0': 0x034,
  '1': 0x121,
  '2': 0x061,
  '3': 0x160,
  '4': 0x031,
  '5': 0x130,
  '6': 0x070,
  '7': 0x025,
  '8': 0x124,
  '9': 0x064,
};
const delimitador = 0x094;

/** Codifica el número de guía en barras Code 39 y calcula el área de dibujo del SVG. */
export function codigoDeBarras(numeroGuia: string) {
  const patrones = Array.from(numeroGuia, (digito) => digitos[digito]);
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
