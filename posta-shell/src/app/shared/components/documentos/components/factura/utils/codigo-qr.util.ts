import qrcode from 'qrcode-generator';
import { FORMATO } from '../../../constants/formato.constants';

const formatoImporte = new Intl.NumberFormat(FORMATO.idioma, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Codifica únicamente la guía y el total en COP, sin incluir información personal. */
export function codigoQr(numeroGuia: string, total: number) {
  const texto = [
    'Posta (demo)',
    `Guía ${numeroGuia}`,
    `Total ${FORMATO.moneda} ${formatoImporte.format(total)}`,
  ].join('\n');
  const codigo = qrcode(0, 'M');
  // El modo Byte espera un carácter por byte, también para la tilde de «Guía».
  const bytes = new TextEncoder().encode(texto);
  codigo.addData(String.fromCharCode(...bytes), 'Byte');
  codigo.make();

  const lado = codigo.getModuleCount();
  const modulos: string[] = [];
  for (let y = 0; y < lado; y++) {
    for (let x = 0; x < lado; x++) {
      if (codigo.isDark(y, x)) {
        modulos.push(`M${x} ${y}h1v1h-1z`);
      }
    }
  }

  // Reservar cuatro módulos libres en cada borde permite leer el código al imprimir.
  return { vista: `-4 -4 ${lado + 8} ${lado + 8}`, trazado: modulos.join('') };
}
